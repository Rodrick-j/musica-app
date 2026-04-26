import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Howl } from 'howler';

const MusicContext = createContext();
export const useMusic = () => useContext(MusicContext);

const LIBRARY = [
  {
    id: 1,
    title: 'Midnight City',
    artist: 'M83',
    cover: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&h=300&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    id: 2,
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    cover: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=300&h=300&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    id: 3,
    title: 'Levitating',
    artist: 'Dua Lipa',
    cover: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&h=300&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  },
  {
    id: 4,
    title: 'Stay',
    artist: 'The Kid LAROI',
    cover: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
  },
];

export const MusicProvider = ({ children }) => {
  // ─── Persistencia: Cargar desde localStorage ──────────────────
  const [library, setLibrary] = useState(() => {
    const saved = localStorage.getItem('vibestream_library');
    return saved ? JSON.parse(saved) : LIBRARY;
  });

  const [liked, setLiked] = useState(() => {
    const saved = localStorage.getItem('vibestream_liked');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  // Guardar en cada cambio
  useEffect(() => {
    localStorage.setItem('vibestream_library', JSON.stringify(library));
  }, [library]);

  useEffect(() => {
    localStorage.setItem('vibestream_liked', JSON.stringify(Array.from(liked)));
  }, [liked]);

  // ─── Acciones de biblioteca ──────────────────────────────
  const addToLibrary = (song) => {
    setLibrary(prev => {
      if (prev.find(s => s.id === song.id)) return prev;
      return [song, ...prev];
    });
  };

  const removeSong = (id) => {
    setLibrary(prev => prev.filter(s => s.id !== id));
  };

  const [currentSong, setCurrentSong] = useState(library[0] || null);
  const [isPlaying,   setIsPlaying]   = useState(false);
  const [progress,    setProgress]    = useState(0);
  const [duration,    setDuration]    = useState(0);
  const [volume,      setVolume]      = useState(0.7);
  const [isMuted,     setIsMuted]     = useState(false);
  const [isShuffle,   setIsShuffle]   = useState(false);
  const [isRepeat,    setIsRepeat]    = useState(false);

  const soundRef   = useRef(null);
  const intervalRef = useRef(null);

  // ─── Core: cargar canción ───────────────────────────────
  const loadSong = (song, autoPlay = true) => {
    if (!song) return;
    if (soundRef.current) soundRef.current.unload();
    clearInterval(intervalRef.current);

    setCurrentSong(song);
    setProgress(0);
    setDuration(0);

    soundRef.current = new Howl({
      src: [song.url],
      format: ['mp4', 'm4a', 'mp3', 'webm'],
      html5: true,
      volume: isMuted ? 0 : volume,
      onloaderror: (id, err) => console.error("Error cargando audio:", err),
      onplayerror: (id, err) => {
        console.error("Error reproduciendo audio:", err);
        soundRef.current.once('unlock', () => soundRef.current.play());
      },
      onplay: () => {
        setIsPlaying(true);
        setDuration(soundRef.current.duration());
      },
      onpause: () => setIsPlaying(false),
      onstop:  () => setIsPlaying(false),
      onend:   () => {
        setIsPlaying(false);
        setProgress(0);
        if (isRepeat) {
          soundRef.current.play();
        } else {
          playNext();
        }
      },
      onload: () => setDuration(soundRef.current.duration()),
    });

    if (autoPlay) soundRef.current.play();
  };

  const playSong   = (song) => {
    // Si la canción no está en la biblioteca, la añadimos automáticamente
    addToLibrary(song);
    loadSong(song, true);
  };

  const togglePlay = () => {
    if (!soundRef.current) return;
    if (isPlaying) soundRef.current.pause();
    else           soundRef.current.play();
  };

  // ─── Siguiente / Anterior ───────────────────────────────
  const getCurrentIndex = () => library.findIndex(s => s.id === currentSong?.id);

  const playNext = () => {
    if (library.length === 0) return;
    const idx = getCurrentIndex();
    let next;
    if (isShuffle) {
      let r;
      do { r = Math.floor(Math.random() * library.length); } while (r === idx && library.length > 1);
      next = library[r];
    } else {
      next = library[(idx + 1) % library.length];
    }
    loadSong(next, true);
  };

  const playPrev = () => {
    if (library.length === 0) return;
    // Si el progreso es > 5%, reiniciar; si no, ir a la anterior
    if (soundRef.current && (progress * duration) > 5) {
      soundRef.current.seek(0);
      setProgress(0);
      return;
    }
    const idx  = getCurrentIndex();
    const prev = library[(idx - 1 + library.length) % library.length];
    loadSong(prev, true);
  };

  // ─── Volumen / Mute ─────────────────────────────────────
  const updateVolume = (val) => {
    setVolume(val);
    setIsMuted(val === 0);
    if (soundRef.current) soundRef.current.volume(val);
  };

  const toggleMute = () => {
    const muting = !isMuted;
    setIsMuted(muting);
    if (soundRef.current) soundRef.current.volume(muting ? 0 : volume);
  };

  // ─── Seek ───────────────────────────────────────────────
  const seek = (val) => {
    if (soundRef.current) {
      soundRef.current.seek(val * duration);
      setProgress(val);
    }
  };

  // ─── Shuffle / Repeat ───────────────────────────────────
  const toggleShuffle = () => setIsShuffle(s => !s);
  const toggleRepeat  = () => setIsRepeat(r => !r);

  // ─── Liked songs ────────────────────────────────────────
  const toggleLike = (id) => {
    setLiked(prev => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  };

  // ─── Descargar ──────────────────────────────────────────
  const downloadSong = (song) => {
    // Si es una canción de la biblioteca estática, usamos su URL
    // Si viene de búsqueda, usamos el endpoint /descargar
    let downloadUrl = song.url;
    if (song.url.includes('/stream')) {
      const tituloEncoded = encodeURIComponent(song.title);
      downloadUrl = song.url.replace('/stream', '/descargar') + `&titulo=${tituloEncoded}`;
    }
    
    const a = document.createElement('a');
    a.href     = downloadUrl;
    a.download = `${song.title} - ${song.artist}.mp3`;
    a.target   = '_blank';
    a.click();
  };

  // ─── Compartir ──────────────────────────────────────────
  const shareSong = async (song) => {
    const text = `🎵 Escucha "${song.title}" de ${song.artist} en VibeStream`;
    if (navigator.share) {
      try {
        await navigator.share({ title: song.title, text, url: window.location.href });
      } catch (err) {
        console.log("Error al compartir", err);
      }
    } else {
      await navigator.clipboard.writeText(text);
      alert('¡Enlace copiado al portapapeles!');
    }
  };

  // ─── Progreso en tiempo real ────────────────────────────
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        if (soundRef.current && duration > 0) {
          setProgress(soundRef.current.seek() / duration || 0);
        }
      }, 500);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, duration]);

  const value = {
    library, currentSong, isPlaying, progress, duration,
    volume, isMuted, isShuffle, isRepeat, liked,
    playSong, togglePlay, playNext, playPrev,
    updateVolume, toggleMute, seek,
    toggleShuffle, toggleRepeat,
    toggleLike, downloadSong, shareSong, removeSong, addToLibrary,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
    </MusicContext.Provider>
  );
};
