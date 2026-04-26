"""
VibeStream Backend — FastAPI
============================
Endpoints:
  GET  /buscar?q=...          → Busca canciones en YouTube + enriquece con Spotify
  GET  /descargar?id=...      → Descarga audio de YouTube (MP3) y lo devuelve
  GET  /stream?id=...         → Reproduce audio en streaming sin descargarlo
  GET  /cancion/{video_id}    → Metadatos detallados de una canción
  GET  /descargas             → Lista de canciones ya descargadas
"""

import os, json, asyncio, re
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, BackgroundTasks, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from dotenv import load_dotenv
import yt_dlp
import spotipy
from spotipy.oauth2 import SpotifyClientCredentials
from googleapiclient.discovery import build

# ─── Config ──────────────────────────────────────────────────────
load_dotenv()

YOUTUBE_API_KEY      = os.getenv("YOUTUBE_API_KEY", "")
SPOTIFY_CLIENT_ID    = os.getenv("SPOTIFY_CLIENT_ID", "")
SPOTIFY_CLIENT_SECRET= os.getenv("SPOTIFY_CLIENT_SECRET", "")
BASE_DIR = Path(__file__).resolve().parent
DOWNLOADS_DIR = BASE_DIR / "descargas"
DOWNLOADS_DIR.mkdir(exist_ok=True)

# Asegurar que el directorio actual esté en el PATH para encontrar ffmpeg en Render
os.environ["PATH"] += os.pathsep + str(BASE_DIR)

app = FastAPI(title="VibeStream API", version="1.0.0")

# Permitir llamadas desde el frontend React (localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Clientes de servicios externos ──────────────────────────────

def get_youtube_client():
    if not YOUTUBE_API_KEY or YOUTUBE_API_KEY == "PEGA_TU_CLAVE_AQUI":
        return None
    return build("youtube", "v3", developerKey=YOUTUBE_API_KEY)

def get_spotify_client():
    if not SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_ID == "PEGA_TU_CLIENT_ID_AQUI":
        return None
    return spotipy.Spotify(auth_manager=SpotifyClientCredentials(
        client_id=SPOTIFY_CLIENT_ID,
        client_secret=SPOTIFY_CLIENT_SECRET,
    ))

# ─── Helpers ────────────────────────────────────────────────────

def formato_duracion(ms: int) -> str:
    """Convierte milisegundos de Spotify a mm:ss"""
    s = ms // 1000
    return f"{s // 60}:{s % 60:02d}"

def iso_duracion_a_segundos(iso: str) -> int:
    """Convierte PT3M45S → 225"""
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso)
    if not m:
        return 0
    h, mi, s = (int(x or 0) for x in m.groups())
    return h * 3600 + mi * 60 + s

def enriquecer_con_spotify(titulo: str, artista: str, sp) -> dict:
    """Busca la canción en Spotify para obtener portada de alta calidad y popularidad."""
    if not sp:
        return {}
    try:
        resultados = sp.search(q=f"{titulo} {artista}", type="track", limit=1)
        tracks = resultados.get("tracks", {}).get("items", [])
        if not tracks:
            return {}
        t = tracks[0]
        return {
            "spotify_id":  t["id"],
            "portada":     t["album"]["images"][0]["url"] if t["album"]["images"] else None,
            "album":       t["album"]["name"],
            "popularidad": t["popularity"],
            "preview_url": t.get("preview_url"),
            "duracion":    formato_duracion(t["duration_ms"]),
        }
    except Exception:
        return {}

# ─── ENDPOINT: Buscar ────────────────────────────────────────────

@app.get("/buscar")
async def buscar(q: str = Query(..., description="Nombre de la canción o artista")):
    """
    Busca canciones usando YouTube Data API.
    Si YouTube API no está disponible, usa yt-dlp como fallback (sin key).
    Enriquece resultados con datos de Spotify.
    """
    youtube = get_youtube_client()
    sp      = get_spotify_client()

    if youtube:
        # ── Búsqueda con YouTube Data API ──
        try:
            resp = youtube.search().list(
                part="snippet",
                q=q,
                type="video",
                maxResults=15,
                fields="items(id/videoId,snippet(title,channelTitle,thumbnails,publishedAt))"
            ).execute()

            # Obtener duración de cada video
            video_ids = [item["id"]["videoId"] for item in resp.get("items", [])]
            details_resp = youtube.videos().list(
                part="contentDetails,statistics",
                id=",".join(video_ids)
            ).execute()
            duraciones = {
                v["id"]: iso_duracion_a_segundos(v["contentDetails"]["duration"])
                for v in details_resp.get("items", [])
            }

            results = []
            for item in resp.get("items", []):
                vid = item["id"]["videoId"]
                snip = item["snippet"]
                titulo  = snip["title"]
                artista = snip["channelTitle"]

                # Limpiar título (quitar "(Official Video)", etc.)
                titulo_limpio = re.sub(
                    r"\(.*?(official|video|audio|lyrics|lyric|hd|hq|mv).*?\)",
                    "", titulo, flags=re.IGNORECASE
                ).strip()

                secs  = int(duraciones.get(vid, 0))

                results.append({
                    "id":       vid,
                    "titulo":   titulo_limpio or titulo,
                    "artista":  artista,
                    "portada":  snip["thumbnails"].get("high", {}).get("url") or f"https://img.youtube.com/vi/{vid}/hqdefault.jpg",
                    "duracion": f"{secs//60}:{secs%60:02d}" if secs else "?",
                    "album":    "Single",
                    "url_yt":   f"https://www.youtube.com/watch?v={vid}"
                })
            return {"resultados": results, "fuente": "youtube_api"}

        except Exception as e:
            # Si falla YouTube API, caer en yt-dlp
            pass

    # ── Fallback: búsqueda con yt-dlp (sin API key) ──
    loop = asyncio.get_event_loop()
    results = await loop.run_in_executor(None, _buscar_ytdlp, q, sp)
    return {"resultados": results, "fuente": "yt_dlp"}


def _buscar_ytdlp(query: str, sp) -> list:
    """Búsqueda de YouTube sin API key usando yt-dlp — devuelve hasta 15 resultados."""
    opts = {
        "quiet": True,
        "no_warnings": True,
        "extract_flat": True,
        "default_search": "ytsearch15",
    }
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(f"ytsearch15:{query}", download=False)

    results = []
    for entry in (info.get("entries") or []):
        vid     = entry.get("id", "")
        titulo  = entry.get("title", "")
        artista = entry.get("uploader") or entry.get("channel", "Desconocido")
        secs    = int(entry.get("duration") or 0)

        titulo_limpio = re.sub(
            r"\(.*?(official|video|audio|lyrics|lyric|hd|hq|mv).*?\)",
            "", titulo, flags=re.IGNORECASE
        ).strip()

        results.append({
            "id":       vid,
            "titulo":   titulo_limpio or titulo,
            "artista":  artista,
            "portada":  f"https://img.youtube.com/vi/{vid}/hqdefault.jpg",
            "duracion": f"{secs//60}:{secs%60:02d}" if secs else "?",
            "album":    "Single",
            "url_yt":   f"https://www.youtube.com/watch?v={vid}"
        })
    return results


from fastapi.responses import FileResponse, StreamingResponse, RedirectResponse

# ─── ENDPOINT: Stream (reproducir sin descargar) ─────────────────

@app.get("/stream")
async def stream(id: str = Query(...)):
    """
    Realiza una redirección HTTP 307 a la URL del audio generada por yt-dlp.
    Esto permite que el elemento <audio> de HTML5 maneje nativamente los
    'Byte Ranges' para adelantar o retrasar la canción.
    """
    try:
        opts = {
            "quiet": True,
            "format": "bestaudio[ext=m4a]/bestaudio/best",
            "no_warnings": True,
        }
        loop = asyncio.get_event_loop()
        url  = await loop.run_in_executor(None, _obtener_url_audio, id, opts)
        if not url:
            raise HTTPException(status_code=404, detail="No se encontró audio")
            
        return RedirectResponse(url=url, status_code=307)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def _obtener_url_audio(video_id: str, opts: dict) -> Optional[str]:
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(
            f"https://www.youtube.com/watch?v={video_id}",
            download=False
        )
    fmts = info.get("formats", [])
    # Preferir audio M4A/AAC sin video
    for f in reversed(fmts):
        if f.get("vcodec") == "none" and f.get("acodec") != "none":
            return f.get("url")
    return info.get("url")


# ─── ENDPOINT: Descargar MP3 ─────────────────────────────────────

@app.get("/descargar")
async def descargar(id: str = Query(...), titulo: Optional[str] = Query(None)):
    """
    Descarga el video de YouTube. Intenta convertir a MP3 si FFmpeg existe,
    si no, baja el formato original de audio (m4a/webm) para que funcione sí o sí.
    """
    extensiones_validas = [".mp3", ".m4a", ".webm", ".opus", ".aac"]
    archivo_existente = None
    for ext in extensiones_validas:
        p = DOWNLOADS_DIR / f"{id}{ext}"
        if p.exists():
            archivo_existente = p
            break

    if not archivo_existente:
        import shutil
        ffmpeg_disponible = shutil.which("ffmpeg") is not None

        opts = {
            "format": "bestaudio/best",
            "outtmpl": str(DOWNLOADS_DIR / f"{id}.%(ext)s"),
            "quiet": True,
            "no_warnings": True,
        }

        if ffmpeg_disponible:
            opts["postprocessors"] = [{
                "key": "FFmpegExtractAudio",
                "preferredcodec": "mp3",
                "preferredquality": "192",
            }]
        
        try:
            loop = asyncio.get_event_loop()
            await loop.run_in_executor(None, _descargar_ytdlp, opts, id)
            
            for ext in extensiones_validas:
                p = DOWNLOADS_DIR / f"{id}{ext}"
                if p.exists():
                    archivo_existente = p
                    break
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error en descarga: {e}")

    if not archivo_existente or not archivo_existente.exists():
        raise HTTPException(status_code=404, detail="No se pudo procesar la descarga")

    # Determinar nombre de descarga limpio
    ext = archivo_existente.suffix.lower()
    nombre_limpio = f"{titulo}{ext}" if titulo else archivo_existente.name
    
    # Limpiar caracteres inválidos para el header de HTTP
    nombre_limpio = "".join(c for c in nombre_limpio if c.isalnum() or c in " .-_()")

    media_types = {
        ".mp3":  "audio/mpeg",
        ".m4a":  "audio/mp4",
        ".webm": "audio/webm",
        ".opus": "audio/ogg",
    }
    mtype = media_types.get(ext, "application/octet-stream")

    return FileResponse(
        path=str(archivo_existente),
        media_type=mtype,
        filename=nombre_limpio,
        headers={"Content-Disposition": f'attachment; filename="{nombre_limpio}"'},
    )


def _descargar_ytdlp(opts: dict, video_id: str):
    with yt_dlp.YoutubeDL(opts) as ydl:
        ydl.download([f"https://www.youtube.com/watch?v={video_id}"])


# ─── ENDPOINT: Lista de descargas ────────────────────────────────

@app.get("/descargas")
async def listar_descargas():
    extensiones = ["*.mp3", "*.m4a", "*.webm", "*.opus", "*.aac"]
    archivos = []
    for ext in extensiones:
        archivos.extend(DOWNLOADS_DIR.glob(ext))
    
    # Eliminar duplicados si los hubiera y ordenar por fecha
    archivos = sorted(list(set(archivos)), key=lambda x: x.stat().st_mtime, reverse=True)
    
    return {
        "total": len(archivos),
        "canciones": [
            {
                "id":       f.stem,
                "nombre":   f.name,
                "formato":  f.suffix.replace(".", ""),
                "tamano_mb": round(f.stat().st_size / 1_048_576, 2),
            }
            for f in archivos
        ]
    }


# ─── ENDPOINT: Metadatos detallados ──────────────────────────────

@app.get("/cancion/{video_id}")
async def metadatos_cancion(video_id: str):
    opts = {"quiet": True, "no_warnings": True}
    loop = asyncio.get_event_loop()
    try:
        info = await loop.run_in_executor(None, _info_video, video_id, opts)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    sp    = get_spotify_client()
    extra = enriquecer_con_spotify(info.get("title", ""), info.get("uploader", ""), sp)

    return {
        "id":          video_id,
        "titulo":      info.get("title"),
        "artista":     info.get("uploader") or info.get("channel"),
        "duracion_s":  info.get("duration"),
        "descripcion": info.get("description", "")[:300],
        "portada":     extra.get("portada") or f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg",
        **extra,
    }


def _info_video(video_id: str, opts: dict) -> dict:
    with yt_dlp.YoutubeDL(opts) as ydl:
        return ydl.extract_info(
            f"https://www.youtube.com/watch?v={video_id}",
            download=False
        )


# ─── ENDPOINT: Sugerencias (autocompletado) ──────────────────────

import httpx, json as _json

@app.get("/sugerencias")
async def sugerencias(q: str = Query(...)):
    """
    Devuelve sugerencias de búsqueda en tiempo real usando la API
    pública de sugerencias de YouTube.
    """
    if len(q) < 2:
        return {"sugerencias": []}
    url = "https://suggestqueries.google.com/complete/search"
    params = {"client": "youtube", "ds": "yt", "q": q, "hl": "es"}
    try:
        async with httpx.AsyncClient(timeout=3) as client:
            resp = await client.get(url, params=params)
        # La respuesta es JSONP: window.google.ac.h(["q",[["sug1",0],["sug2",0]...]])
        text = resp.text
        # Extraer el JSON dentro del callback
        start = text.index("[")
        data  = _json.loads(text[start:-1])  # quitar el ")" final
        items = data[1]  # lista de [sugerencia, tipo]
        suggestions = [item[0] for item in items if isinstance(item, list)][:8]
        return {"sugerencias": suggestions}
    except Exception:
        return {"sugerencias": []}


# ─── Health check ────────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "estado": "✅ VibeStream API activa",
        "youtube_api": bool(YOUTUBE_API_KEY and YOUTUBE_API_KEY != "PEGA_TU_CLAVE_AQUI"),
        "spotify_api": bool(SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_ID != "PEGA_TU_CLIENT_ID_AQUI"),
    }
if __name__ == "__main__":
    import uvicorn
    # Render asigna un puerto dinámico en la variable de entorno PORT
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port)
