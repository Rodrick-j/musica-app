import React, { useState, useEffect } from 'react';
import {
  Search, Download, Heart, Play, Clock,
  MoreHorizontal, Music, Flame, Sparkles,
  ChevronRight, Mic2, Radio, Star, Trash2
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';

// ─── Header ─────────────────────────────────────────────
const AppHeader = ({ transparent = false }) => (
  <div className={`px-5 py-3 flex items-center justify-between transition-all z-20
    ${transparent
      ? 'absolute top-0 left-0 right-0'
      : 'sticky top-0 bg-slate-950/80 backdrop-blur-xl border-b border-white/5'}`}>
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl
                      flex items-center justify-center shadow-lg shadow-purple-500/30">
        <Music className="w-4 h-4 text-white" />
      </div>
      <span className="text-lg font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
        VibeStream
      </span>
    </div>
    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500
                    flex items-center justify-center text-[11px] font-bold text-white
                    cursor-pointer shadow-md ring-2 ring-purple-500/30">
      JD
    </div>
  </div>
);

// ─── Sección con título ─────────────────────────────────
const Section = ({ title, icon: Icon, action = 'Ver todo', children }) => (
  <section className="mb-6">
    <div className="flex items-center justify-between px-5 mb-3">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-purple-400" />}
        <h3 className="text-base font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
          {title}
        </h3>
      </div>
      <button className="text-[11px] text-slate-500 hover:text-purple-400 font-semibold
                         uppercase tracking-wider transition-colors flex items-center gap-1">
        {action} <ChevronRight className="w-3 h-3" />
      </button>
    </div>
    {children}
  </section>
);

// ─── Tarjeta rápida (2 columnas) ─────────────────────────
const QuickCard = ({ song }) => {
  const { playSong } = useMusic();
  return (
    <div
      onClick={() => playSong(song)}
      className="flex items-center gap-3 bg-white/5 hover:bg-white/10 active:bg-purple-500/20
                 rounded-xl overflow-hidden cursor-pointer transition-all active:scale-95 group"
    >
      <img src={song.cover} alt={song.title}
           className="w-14 h-14 object-cover flex-shrink-0" />
      <div className="min-w-0 pr-2">
        <p className="text-xs font-semibold text-white truncate">{song.title}</p>
        <p className="text-[10px] text-slate-400 truncate">{song.artist}</p>
      </div>
    </div>
  );
};

// ─── Tarjeta de álbum (scroll horizontal) ────────────────
const AlbumCard = ({ song, rank }) => {
  const { playSong } = useMusic();
  return (
    <div
      onClick={() => playSong(song)}
      className="flex-shrink-0 w-36 cursor-pointer group"
    >
      <div className="relative w-36 h-36 rounded-2xl overflow-hidden mb-2 shadow-xl">
        <img src={song.cover} alt={song.title}
             className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0
                        group-hover:opacity-100 transition-opacity flex items-end p-2">
          <Play className="w-8 h-8 fill-white text-white ml-auto" />
        </div>
        {rank && (
          <div className="absolute top-2 left-2 w-6 h-6 bg-purple-600 rounded-full
                          flex items-center justify-center text-[10px] font-bold text-white shadow">
            {rank}
          </div>
        )}
      </div>
      <p className="text-xs font-semibold text-white truncate px-1">{song.title}</p>
      <p className="text-[10px] text-slate-400 truncate px-1">{song.artist}</p>
    </div>
  );
};

// ─── Tarjeta de artista ──────────────────────────────────
const ArtistCard = ({ name, img, listeners }) => (
  <div className="flex-shrink-0 w-28 text-center cursor-pointer hover:opacity-80 transition-opacity">
    <div className="w-24 h-24 mx-auto rounded-full overflow-hidden mb-2 ring-2 ring-purple-500/30
                    shadow-lg shadow-purple-500/20">
      <img src={img} alt={name} className="w-full h-full object-cover" />
    </div>
    <p className="text-xs font-semibold text-white truncate">{name}</p>
    <p className="text-[10px] text-slate-500">{listeners}</p>
  </div>
);

// ─── Fila de canción ─────────────────────────────────────
const SongRow = ({ song, index }) => {
  const { playSong, currentSong } = useMusic();
  const isActive = currentSong?.id === song.id;
  return (
    <div
      onClick={() => playSong(song)}
      className={`group flex items-center gap-3 px-5 py-2 transition-all cursor-pointer rounded-xl mx-2
        ${isActive ? 'bg-purple-500/10' : 'hover:bg-white/5'}`}
    >
      <span className={`w-5 text-sm text-center flex-shrink-0 group-hover:hidden
        ${isActive ? 'hidden' : 'text-slate-600'}`}>{index + 1}</span>
      {isActive
        ? <span className="w-5 text-purple-400 text-base flex-shrink-0">♪</span>
        : <Play className="w-4 h-4 fill-current text-white flex-shrink-0 hidden group-hover:block" />}

      <img src={song.cover} alt={song.title}
           className="w-11 h-11 rounded-xl shadow-md flex-shrink-0 object-cover" />
      <div className="flex-1 min-w-0">
        <h4 className={`text-sm font-semibold truncate ${isActive ? 'text-purple-300' : 'text-white'}`}>
          {song.title}
        </h4>
        <p className="text-xs text-slate-400 truncate">{song.artist}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button className="text-slate-500 hover:text-purple-400 opacity-0 group-hover:opacity-100 transition-all">
          <Download className="w-4 h-4" />
        </button>
        <span className="text-xs text-slate-600">3:24</span>
        <button className="text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ─── Targeta de Mood ─────────────────────────────────────
const MoodCard = ({ label, color, emoji }) => (
  <div className={`${color} rounded-2xl p-4 cursor-pointer hover:scale-105 active:scale-95
                   transition-transform flex flex-col justify-between h-20 shadow-lg`}>
    <span className="text-2xl">{emoji}</span>
    <span className="text-sm font-bold text-white">{label}</span>
  </div>
);

// ─── Pagina INICIO ───────────────────────────────────────
const PaginaInicio = ({ library }) => (
  <div style={{ animation: 'fadeIn .3s ease-out' }}>

    {/* ── Hero con gradiente dinámico ── */}
    <div className="relative" style={{ height: 280 }}>
      <img
        src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=400&fit=crop"
        alt="Hero"
        className="w-full h-full object-cover"
      />
      {/* Gradiente superior → header transparente */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950" />
      {/* Gradiente radial lateral de color */}
      <div className="absolute inset-0"
           style={{ background: 'radial-gradient(ellipse at 80% 50%, rgba(147,51,234,.35), transparent 70%)' }} />

      <AppHeader transparent />

      {/* Etiqueta dentro del hero */}
      <div className="absolute bottom-5 left-5 right-5">
        <div className="inline-flex items-center gap-1.5 bg-purple-600/80 backdrop-blur-sm
                        text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1
                        rounded-full mb-2 shadow">
          <Flame className="w-3 h-3" /> Playlist Destacada
        </div>
        <h2 className="text-3xl font-black text-white leading-tight mb-3"
            style={{ fontFamily: 'Outfit, sans-serif', textShadow: '0 2px 20px rgba(0,0,0,.6)' }}>
          Ritmos Cyberpunk
        </h2>
        <div className="flex gap-2">
          <button className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2 rounded-full
                             font-bold text-xs shadow-lg shadow-purple-700/40 active:scale-95 transition-all">
            ▶ Reproducir
          </button>
          <button className="bg-white/15 hover:bg-white/25 backdrop-blur-md text-white px-5 py-2
                             rounded-full font-bold text-xs border border-white/20 transition-all active:scale-95">
            + Guardar
          </button>
        </div>
      </div>
    </div>

    {/* ── Escuchado recientemente (scrollable) ── */}
    <Section title="Recientes" icon={Clock}>
      <div className="flex gap-3 overflow-x-auto px-5 pb-1 scrollbar-hide"
           style={{ scrollSnapType: 'x mandatory' }}>
        {library.map(song => (
          <AlbumCard key={song.id} song={song} />
        ))}
        {/* Relleno extra */}
        {library.map(song => (
          <AlbumCard key={'dup-' + song.id} song={song} />
        ))}
      </div>
    </Section>

    {/* ── Acceso rápido (grid 2 col) ── */}
    <Section title="Reproducción rápida" icon={Sparkles} action="">
      <div className="grid grid-cols-2 gap-2 px-5">
        {library.map(song => <QuickCard key={song.id} song={song} />)}
        {library.map(song => <QuickCard key={'q-' + song.id} song={song} />)}
      </div>
    </Section>

    {/* ── Artistas populares ── */}
    <Section title="Artistas Populares" icon={Mic2}>
      <div className="flex gap-4 overflow-x-auto px-5 pb-1 scrollbar-hide">
        {[
          { name: 'M83',       img: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=200&h=200&fit=crop&facepad=2', listeners: '12M oyentes' },
          { name: 'The Weeknd',img: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=200&h=200&fit=crop',            listeners: '85M oyentes' },
          { name: 'Daft Punk', img: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&h=200&fit=crop',            listeners: '43M oyentes' },
          { name: 'Billie E.', img: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=200&h=200&fit=crop',            listeners: '71M oyentes' },
        ].map(a => <ArtistCard key={a.name} {...a} />)}
      </div>
    </Section>

    {/* ── Por estado de ánimo ── */}
    <Section title="¿Cómo te sientes hoy?" icon={Star} action="">
      <div className="grid grid-cols-3 gap-2 px-5">
        <MoodCard label="Energía"    color="bg-gradient-to-br from-orange-500 to-red-600"    emoji="⚡" />
        <MoodCard label="Relajado"   color="bg-gradient-to-br from-blue-500 to-cyan-600"     emoji="🌊" />
        <MoodCard label="Feliz"      color="bg-gradient-to-br from-yellow-400 to-orange-500" emoji="☀️" />
        <MoodCard label="Romántico"  color="bg-gradient-to-br from-pink-500 to-rose-600"     emoji="💜" />
        <MoodCard label="Enfocado"   color="bg-gradient-to-br from-indigo-500 to-purple-600" emoji="🎯" />
        <MoodCard label="Nostálgico" color="bg-gradient-to-br from-slate-500 to-slate-700"   emoji="🌙" />
      </div>
    </Section>

    {/* ── Tendencias ── */}
    <Section title="🔥 Tendencias" icon={Radio}>
      {library.map((song, i) => <SongRow key={song.id} song={song} index={i} />)}
    </Section>

    <div className="h-6" />
  </div>
);

// ─── Otras páginas ───────────────────────────────────────

const PageTitle = ({ title, subtitle }) => (
  <div className="px-5 pt-5 pb-4">
    <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>{title}</h2>
    {subtitle && <p className="text-slate-400 text-xs mt-1">{subtitle}</p>}
  </div>
);

const PaginaBuscar = () => {
  const { playSong, addToLibrary } = useMusic();
  const [query,       setQuery]       = useState('');
  const [results,     setResults]     = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [searched,    setSearched]    = useState(false);
  const [sugerencias, setSugerencias] = useState([]);
  const [showSug,     setShowSug]     = useState(false);
  const [sugIdx,      setSugIdx]      = useState(-1);
  const debounceRef = React.useRef(null);
  const inputRef    = React.useRef(null);

  const API = import.meta.env.DEV ? '/api' : 'https://5925b255cc03b7.lhr.life';

  // ── Autocompletado con debounce 300ms ──────────────────
  React.useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length < 2) { setSugerencias([]); setShowSug(false); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const res  = await fetch(`${API}/sugerencias?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setSugerencias(data.sugerencias || []);
        setShowSug((data.sugerencias || []).length > 0);
        setSugIdx(-1);
      } catch { setSugerencias([]); }
    }, 300);
  }, [query]);

  const buscar = async (q) => {
    const term = (q || query).trim();
    if (!term) return;
    setQuery(term);
    setShowSug(false);
    setSugerencias([]);
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res  = await fetch(`${API}/buscar?q=${encodeURIComponent(term)}`);
      if (!res.ok) throw new Error('Error del servidor');
      const data = await res.json();
      setResults(data.resultados || []);
    } catch {
      setError('No se pudo conectar al servidor. ¿Está el backend corriendo?');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (!showSug || sugerencias.length === 0) { if (e.key === 'Enter') buscar(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSugIdx(i => Math.min(i + 1, sugerencias.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSugIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (sugIdx >= 0) buscar(sugerencias[sugIdx]); else buscar(); }
    else if (e.key === 'Escape') { setShowSug(false); setSugIdx(-1); }
  };

  const reproducirDesdeYT = (cancion) => {
    try {
      playSong({
        id:     cancion.id,
        title:  cancion.titulo,
        artist: cancion.artista,
        cover:  cancion.portada,
        url:    `${API}/stream?id=${cancion.id}`,
      });
    } catch {
      alert('Error local reproduciendo la canción.');
    }
  };


  const descargar = (cancion) => {
    // Asegurar que la canción esté en la biblioteca local para que aparezca con título en la lista de descargas
    addToLibrary({
      id:     cancion.id,
      title:  cancion.titulo,
      artist: cancion.artista,
      cover:  cancion.portada,
      url:    `${API}/stream?id=${cancion.id}`,
    });
    
    const tituloEncoded = encodeURIComponent(cancion.titulo);
    window.open(`${API}/descargar?id=${cancion.id}&titulo=${tituloEncoded}`, '_blank');
  };

  const GENEROS = [
    { label: 'Pop',        color: 'from-pink-600 to-rose-500',    img: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&h=200&fit=crop', q: 'pop hits 2024' },
    { label: 'Rock',       color: 'from-orange-600 to-red-500',   img: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=300&h=200&fit=crop', q: 'rock classic songs' },
    { label: 'Electrónica',color: 'from-blue-600 to-cyan-500',    img: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=200&fit=crop', q: 'electronic music 2024' },
    { label: 'Hip-Hop',   color: 'from-yellow-600 to-amber-500', img: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=300&h=200&fit=crop', q: 'hip hop trap 2024' },
    { label: 'Reggaetón', color: 'from-green-600 to-emerald-500',img: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=200&fit=crop', q: 'reggaeton 2024' },
    { label: 'Clásica',   color: 'from-purple-600 to-indigo-500',img: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=300&h=200&fit=crop', q: 'classical music mozart beethoven' },
  ];

  return (
    <div>
      <AppHeader />
      <div className="px-5 pt-5 pb-4">
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>Buscar</h2>
        <p className="text-slate-400 text-xs mt-1">Millones de canciones de YouTube</p>
      </div>

      {/* Buscador con autocompletado */}
      <div className="px-5 mb-5 relative z-30">
        <div className="relative flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKey}
              onFocus={() => sugerencias.length > 0 && setShowSug(true)}
              onBlur={() => setTimeout(() => setShowSug(false), 150)}
              placeholder="Artistas, canciones, álbumes..."
              className="w-full bg-slate-800/70 border border-slate-700/50 rounded-2xl py-3 pl-11 pr-4
                         text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2
                         focus:ring-purple-500"
            />
            
            {/* Dropdown de sugerencias */}
            {showSug && sugerencias.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-2xl shadow-xl overflow-hidden z-50">
                {sugerencias.map((sug, i) => (
                  <div
                    key={i}
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevents input from losing focus immediately just in case
                      buscar(sug);
                    }}
                    className={`px-4 py-3 flex items-center gap-3 cursor-pointer text-sm transition-colors
                      ${sugIdx === i ? 'bg-purple-600/30 text-purple-300' : 'text-slate-300 hover:bg-white/5'}`}
                  >
                    <Search className="w-3.5 h-3.5 text-slate-500" />
                    <span>{sug}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => buscar()}
                  className="bg-purple-600 hover:bg-purple-500 text-white px-4 rounded-2xl font-bold
                             text-sm transition-all active:scale-95 flex-shrink-0">
            {loading ? '...' : 'Buscar'}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-5 mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-sm text-red-300 flex items-start gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-12 gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
          <p className="text-slate-400 text-sm">Buscando en YouTube...</p>
        </div>
      )}

      {/* Resultados */}
      {!loading && results.length > 0 && (
        <div className="px-2 mb-6">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 mb-3">
            {results.length} resultados para "{query}"
          </p>
          {results.map((cancion, i) => (
            <div key={cancion.id}
                 className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-all cursor-pointer"
                 onClick={() => reproducirDesdeYT(cancion)}>
              <span className="w-5 text-sm text-center text-slate-600 group-hover:hidden flex-shrink-0">{i + 1}</span>
              <Play className="w-4 h-4 fill-white text-white flex-shrink-0 hidden group-hover:block" />
              <img src={cancion.portada} alt="" onError={e => e.target.src = 'https://img.youtube.com/vi/' + cancion.id + '/hqdefault.jpg'}
                   className="w-12 h-12 rounded-xl object-cover flex-shrink-0 shadow-md" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{cancion.titulo}</p>
                <p className="text-xs text-slate-400 truncate">{cancion.artista} {cancion.album && cancion.album !== 'Single' ? `· ${cancion.album}` : ''}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <span className="text-xs text-slate-600 mr-1">{cancion.duracion}</span>
                <button
                  onClick={e => { e.stopPropagation(); descargar(cancion); }}
                  title="Descargar MP3"
                  className="text-slate-500 hover:text-purple-400 opacity-0 group-hover:opacity-100 transition-all p-1.5 rounded-lg hover:bg-white/10"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sin resultados */}
      {!loading && searched && results.length === 0 && !error && (
        <div className="text-center py-16 px-8">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-slate-400 font-semibold">Sin resultados para "{query}"</p>
          <p className="text-slate-600 text-sm mt-1">Prueba con otro término de búsqueda</p>
        </div>
      )}

      {/* Géneros (solo si no hay búsqueda activa) */}
      {!searched && !loading && (
        <div className="px-5">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">O explora por género</p>
          <div className="grid grid-cols-2 gap-3">
            {GENEROS.map(g => (
              <div key={g.label}
                   onClick={() => { setQuery(g.q); buscar(); }}
                   className={`relative h-24 rounded-2xl overflow-hidden cursor-pointer
                               hover:scale-105 active:scale-95 transition-transform shadow-lg bg-gradient-to-br ${g.color}`}>
                <img src={g.img} alt={g.label} className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50" />
                <div className="absolute bottom-3 left-4">
                  <span className="text-white font-bold text-base" style={{ fontFamily: 'Outfit,sans-serif' }}>{g.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="h-6" />
    </div>
  );
};

const LibrarySongRow = ({ song, index }) => {
  const { playSong, currentSong, removeSong, downloadSong } = useMusic();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isActive = currentSong?.id === song.id;

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirmDelete) {
      removeSong(song.id);
    } else {
      setConfirmDelete(true);
      // auto-cancel after 3s
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <div className={`group flex items-center gap-3 px-4 py-2.5 transition-all cursor-pointer rounded-xl mx-2
      ${isActive ? 'bg-purple-500/10' : 'hover:bg-white/5'}`}>

      {/* Número / playing indicator */}
      <span className={`w-5 text-sm text-center flex-shrink-0
        ${isActive ? 'hidden' : 'text-slate-600 group-hover:hidden'}`}>{index + 1}</span>
      {isActive
        ? <span className="w-5 text-purple-400 text-base flex-shrink-0">♪</span>
        : <Play onClick={() => playSong(song)}
                className="w-4 h-4 fill-current text-white flex-shrink-0 hidden group-hover:block" />}

      {/* Info */}
      <div className="flex items-center gap-3 flex-1 min-w-0" onClick={() => playSong(song)}>
        <img src={song.cover} alt={song.title}
             className="w-11 h-11 rounded-xl shadow-md flex-shrink-0 object-cover" />
        <div className="min-w-0">
          <h4 className={`text-sm font-semibold truncate ${isActive ? 'text-purple-300' : 'text-white'}`}>
            {song.title}
          </h4>
          <p className="text-xs text-slate-400 truncate">{song.artist}</p>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {/* Descarga (hover) */}
        <button
          onClick={(e) => { e.stopPropagation(); downloadSong(song); }}
          className="text-slate-500 hover:text-purple-400 opacity-0 group-hover:opacity-100 transition-all p-1.5"
          title="Descargar"
        >
          <Download className="w-4 h-4" />
        </button>

        {/* Borrar */}
        <button
          onClick={handleDelete}
          title={confirmDelete ? 'Toca de nuevo para confirmar' : 'Eliminar de la biblioteca'}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all
            ${confirmDelete
              ? 'bg-red-500/20 text-red-400 border border-red-500/40'
              : 'text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100'}`}
        >
          <Trash2 className="w-4 h-4" />
          {confirmDelete && <span>¿Seguro?</span>}
        </button>
      </div>
    </div>
  );
};

const PaginaBiblioteca = ({ library }) => (
  <div>
    <AppHeader />
    <div className="px-5 pt-5 pb-4">
      <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
        Tu Biblioteca
      </h2>
      <p className="text-slate-400 text-xs mt-1">{library.length} canciones guardadas</p>
    </div>

    {library.length === 0 ? (
      <div className="text-center py-20 px-8">
        <div className="text-6xl mb-4">🎵</div>
        <p className="text-slate-400 font-semibold mb-2">Tu biblioteca está vacía</p>
        <p className="text-slate-600 text-sm">Las canciones que añadas aparecerán aquí</p>
      </div>
    ) : (
      <div>
        <div className="px-4 mb-1 flex items-center gap-4 border-b border-white/5 pb-2">
          <span className="text-xs font-bold text-slate-600 w-5">#</span>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex-1">Título</span>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider opacity-0 group-hover:opacity-100">
            Acciones
          </span>
        </div>
        {library.map((song, i) => (
          <LibrarySongRow key={song.id} song={song} index={i} />
        ))}
      </div>
    )}
    <div className="h-4" />
  </div>
);

const PaginaDescargas = () => {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const { library } = useMusic();

  useEffect(() => {
    fetch('/api/descargas')
      .then(res => res.json())
      .then(data => {
        // Enriquecer datos del backend con metadatos de la biblioteca local si existen
        const enriched = (data.canciones || []).map(d => {
          const meta = library.find(s => s.id === d.id);
          return {
            id: d.id,
            title: meta?.title || d.nombre,
            artist: meta?.artist || 'Descargado',
            cover: meta?.cover || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&h=200&fit=crop',
            size: d.tamano_mb,
            url: `/api/stream?id=${d.id}`
          };
        });
        setDownloads(enriched);
      })
      .catch(err => console.error("Error cargando descargas:", err))
      .finally(() => setLoading(false));
  }, [library]);

  const totalSize = downloads.reduce((acc, s) => acc + (s.size || 0), 0).toFixed(1);

  return (
    <div>
      <AppHeader />
      <PageTitle title="Descargas" subtitle="Escucha sin internet" />
      
      <div className="px-5 mb-5">
        <div className="bg-slate-800/40 border border-slate-700/40 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center flex-shrink-0">
            <Download className="w-6 h-6 text-green-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">Almacenamiento Offline</p>
            <p className="text-xs text-slate-400 mb-1.5">{totalSize} MB usados en este dispositivo</p>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-1000" 
                style={{ width: `${Math.min(100, (totalSize / 500) * 100)}%` }} 
              />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : downloads.length === 0 ? (
        <div className="text-center py-20 px-8">
          <div className="text-6xl mb-4">📥</div>
          <p className="text-slate-400 font-semibold mb-2">No hay descargas aún</p>
          <p className="text-slate-600 text-sm">Las canciones que descargues aparecerán aquí</p>
        </div>
      ) : (
        <div>
          {downloads.map((s, i) => <SongRow key={s.id} song={s} index={i} />)}
        </div>
      )}
      <div className="h-4"/>
    </div>
  );
};

const PaginaFavoritos = () => {
  const { library, liked } = useMusic();
  const favorites = library.filter(s => liked.has(s.id));

  return (
    <div>
      <AppHeader />
      <PageTitle title="Favoritos ❤️" subtitle={`${favorites.length} canciones`} />
      
      {favorites.length === 0 ? (
        <div className="text-center py-20 px-8">
          <div className="text-6xl mb-4">❤️</div>
          <p className="text-slate-400 font-semibold mb-2">Aún no tienes favoritos</p>
          <p className="text-slate-600 text-sm">Toca el corazón en cualquier canción para guardarla</p>
        </div>
      ) : (
        <div>
          {favorites.map((s, i) => <SongRow key={s.id} song={s} index={i} />)}
        </div>
      )}
      <div className="h-4"/>
    </div>
  );
};

// ─── Router ──────────────────────────────────────────────
const MainView = ({ activePage }) => {
  const { library } = useMusic();
  const pages = {
    inicio:     <PaginaInicio library={library} />,
    buscar:     <PaginaBuscar />,
    biblioteca: <PaginaBiblioteca library={library} />,
    descargas:  <PaginaDescargas />,
    favoritos:  <PaginaFavoritos />,
  };
  return (
    <main className="h-full overflow-y-auto bg-slate-950">
      {pages[activePage] ?? pages.inicio}
    </main>
  );
};

export default MainView;
