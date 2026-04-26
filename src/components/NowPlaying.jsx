import React, { useState } from 'react';
import {
  ChevronDown, MoreHorizontal, Heart, Shuffle,
  SkipBack, Play, Pause, SkipForward, Repeat,
  Volume2, VolumeX, ListMusic, Share2, Download, Mic2, X
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';

// ─── Panel de Cola ──────────────────────────────────────
const QueuePanel = ({ onClose }) => {
  const { library, currentSong, playSong } = useMusic();
  return (
    <div className="absolute inset-0 z-10 flex flex-col"
         style={{ background: 'rgba(10,10,20,.96)', backdropFilter: 'blur(20px)' }}>
      <div className="flex items-center justify-between px-5 pt-12 pb-4 border-b border-white/10">
        <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
          Cola de reproducción
        </h3>
        <button onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        {library.map((song, i) => {
          const active = currentSong?.id === song.id;
          return (
            <div key={song.id} onClick={() => playSong(song)}
                 className={`flex items-center gap-3 px-5 py-3 cursor-pointer transition-all
                   ${active ? 'bg-purple-500/15' : 'hover:bg-white/5'}`}>
              <img src={song.cover} alt="" className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${active ? 'text-purple-300' : 'text-white'}`}>
                  {song.title}
                </p>
                <p className="text-xs text-slate-400 truncate">{song.artist}</p>
              </div>
              {active && <span className="text-purple-400 text-base">♪</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Panel de Letra ─────────────────────────────────────
const LyricsPanel = ({ song, onClose }) => (
  <div className="absolute inset-0 z-10 flex flex-col"
       style={{ background: 'rgba(10,10,20,.96)', backdropFilter: 'blur(20px)' }}>
    <div className="flex items-center justify-between px-5 pt-12 pb-4 border-b border-white/10">
      <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>Letra</h3>
      <button onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white">
        <X className="w-4 h-4" />
      </button>
    </div>
    <div className="flex-1 overflow-y-auto px-8 py-6 text-center">
      <p className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
        {song?.title}
      </p>
      <p className="text-sm text-purple-300 mb-8">{song?.artist}</p>
      <div className="space-y-4 text-slate-300 text-base leading-relaxed">
        <p className="text-white font-semibold text-lg">🎵 Letra no disponible</p>
        <p className="text-slate-400 text-sm">
          Conecta con Musixmatch o Genius para ver letras en tiempo real.
        </p>
        <div className="mt-8 p-4 bg-white/5 rounded-2xl">
          <p className="text-xs text-slate-500">Próximamente: letras sincronizadas con la música</p>
        </div>
      </div>
    </div>
  </div>
);

// ─── Panel de Opciones ──────────────────────────────────
const OptionsMenu = ({ song, onClose }) => {
  const { downloadSong, shareSong, toggleLike, liked } = useMusic();
  const isLiked = liked?.has(song?.id);
  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 rounded-t-3xl overflow-hidden"
         style={{ background: '#1e293b', boxShadow: '0 -20px 60px rgba(0,0,0,.8)' }}>
      <div className="w-10 h-1 bg-slate-600 rounded-full mx-auto mt-3 mb-4" />
      <div className="px-5 pb-2 mb-4 flex items-center gap-3 border-b border-white/10 pb-4">
        <img src={song?.cover} alt="" className="w-12 h-12 rounded-xl object-cover" />
        <div>
          <p className="text-sm font-bold text-white">{song?.title}</p>
          <p className="text-xs text-slate-400">{song?.artist}</p>
        </div>
      </div>
      {[
        { icon: isLiked ? '💜' : '🤍', label: isLiked ? 'Quitar de favoritos' : 'Añadir a favoritos', action: () => { toggleLike(song?.id); onClose(); } },
        { icon: '📥', label: 'Descargar canción', action: () => { downloadSong(song); onClose(); } },
        { icon: '🔗', label: 'Compartir',          action: () => { shareSong(song); onClose(); } },
        { icon: '➕', label: 'Añadir a playlist',  action: onClose },
        { icon: '🎤', label: 'Ver artista',         action: onClose },
      ].map(item => (
        <button key={item.label} onClick={item.action}
                className="flex items-center gap-4 w-full px-5 py-3.5 hover:bg-white/5 transition-colors text-left">
          <span className="text-xl w-7">{item.icon}</span>
          <span className="text-sm font-medium text-white">{item.label}</span>
        </button>
      ))}
      <button onClick={onClose}
              className="w-full py-4 text-sm text-slate-500 hover:text-white transition-colors">
        Cancelar
      </button>
    </div>
  );
};

// ─── NowPlaying Principal ───────────────────────────────
const NowPlaying = ({ onClose }) => {
  const {
    currentSong, isPlaying, togglePlay, progress, duration, seek,
    volume, updateVolume, isMuted, toggleMute,
    isShuffle, toggleShuffle, isRepeat, toggleRepeat,
    playNext, playPrev, toggleLike, liked, downloadSong, shareSong,
  } = useMusic();

  const [panel, setPanel]     = useState(null); // 'queue' | 'lyrics' | 'options'

  if (!currentSong) return null;

  const isLiked = liked?.has(currentSong.id);

  const fmt = (s) => {
    if (!s || isNaN(s) || !isFinite(s)) return '0:00';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden"
         style={{ background: 'linear-gradient(160deg, #1e0a3c 0%, #0f172a 50%, #0c1a2e 100%)' }}>

      {/* Fondo borroso de la portada */}
      <div className="absolute inset-0 opacity-25 pointer-events-none"
           style={{
             backgroundImage: `url(${currentSong.cover})`,
             backgroundSize: 'cover',
             filter: 'blur(60px) saturate(2)',
           }} />

      {/* Overlay oscuro base */}
      <div className="absolute inset-0 bg-slate-950/40 pointer-events-none" />

      {/* ── Topbar ── */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-12 pb-2 flex-shrink-0">
        <button onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 active:scale-95 transition-all">
          <ChevronDown className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Reproduciendo ahora</p>
          <p className="text-xs text-purple-300 font-bold">Playlist Destacada</p>
        </div>
        <button onClick={() => setPanel('options')}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 active:scale-95 transition-all">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* ── Contenido central ── */}
      <div className="relative z-10 flex-1 flex flex-col px-7 min-h-0 overflow-y-auto pb-4">

        {/* Portada */}
        <div className="mx-auto mt-2 mb-5 flex-shrink-0"
             style={{ width: '68vw', maxWidth: 260, aspectRatio: '1/1' }}>
          <div className={`w-full h-full rounded-3xl overflow-hidden shadow-2xl transition-all duration-500
              ${isPlaying ? 'scale-100' : 'scale-90'}`}
               style={{ boxShadow: isPlaying ? '0 20px 60px rgba(147,51,234,.5)' : '0 10px 30px rgba(0,0,0,.7)' }}>
            <img src={currentSong.cover} alt="" className="w-full h-full object-cover" />
          </div>
          {isPlaying && (
            <div className="mx-auto mt-2 h-3 rounded-full opacity-40"
                 style={{ width: '55%', background: 'radial-gradient(ellipse, #9333ea, transparent 70%)', filter: 'blur(6px)' }} />
          )}
        </div>

        {/* Info + Like */}
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-black text-white truncate" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {currentSong.title}
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">{currentSong.artist}</p>
          </div>
          <button onClick={() => toggleLike(currentSong.id)}
                  className={`ml-4 transition-all active:scale-90 ${isLiked ? 'text-pink-400 scale-110' : 'text-slate-500 hover:text-slate-300'}`}>
            <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Progress */}
        <div className="mb-3 flex-shrink-0">
          <div className="relative h-1.5 bg-white/10 rounded-full cursor-pointer group">
            <div className="absolute inset-y-0 left-0 rounded-full"
                 style={{ width: `${(progress * 100).toFixed(2)}%`, background: 'linear-gradient(90deg,#9333ea,#ec4899)' }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md
                            opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                 style={{ left: `calc(${(progress * 100).toFixed(2)}% - 7px)` }} />
            <input type="range" min="0" max="1" step="0.001" value={progress}
                   onChange={e => seek(parseFloat(e.target.value))}
                   className="absolute inset-0 w-full opacity-0 cursor-pointer h-full" />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-slate-500">{fmt(progress * duration)}</span>
            <span className="text-[10px] text-slate-500">{fmt(duration)}</span>
          </div>
        </div>

        {/* Controles */}
        <div className="flex items-center justify-between mb-5 flex-shrink-0">
          <button onClick={toggleShuffle}
                  className={`p-2 transition-all active:scale-90 ${isShuffle ? 'text-purple-400' : 'text-slate-500 hover:text-white'}`}>
            <Shuffle className="w-5 h-5" />
            {isShuffle && <div className="w-1 h-1 bg-purple-400 rounded-full mx-auto mt-0.5" />}
          </button>
          <button onClick={playPrev} className="p-2 text-white hover:text-purple-300 active:scale-90 transition-all">
            <SkipBack className="w-7 h-7 fill-current" />
          </button>
          <button onClick={togglePlay}
                  className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-black
                             hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-white/20">
            {isPlaying ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
          </button>
          <button onClick={playNext} className="p-2 text-white hover:text-purple-300 active:scale-90 transition-all">
            <SkipForward className="w-7 h-7 fill-current" />
          </button>
          <button onClick={toggleRepeat}
                  className={`p-2 transition-all active:scale-90 ${isRepeat ? 'text-purple-400' : 'text-slate-500 hover:text-white'}`}>
            <Repeat className="w-5 h-5" />
            {isRepeat && <div className="w-1 h-1 bg-purple-400 rounded-full mx-auto mt-0.5" />}
          </button>
        </div>

        {/* Volumen */}
        <div className="flex items-center gap-3 mb-5 flex-shrink-0">
          <button onClick={toggleMute} className="text-slate-500 hover:text-white transition-colors flex-shrink-0">
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div className="flex-1 relative h-1 bg-white/10 rounded-full cursor-pointer">
            <div className="absolute inset-y-0 left-0 bg-white/50 rounded-full"
                 style={{ width: `${(isMuted ? 0 : volume) * 100}%` }} />
            <input type="range" min="0" max="1" step="0.01"
                   value={isMuted ? 0 : volume}
                   onChange={e => updateVolume(parseFloat(e.target.value))}
                   className="absolute inset-0 w-full opacity-0 cursor-pointer" />
          </div>
          <Volume2 className="w-5 h-5 text-slate-400 flex-shrink-0" />
        </div>

        {/* Acciones rápidas */}
        <div className="flex items-center justify-around flex-shrink-0">
          {[
            { Icon: Share2,    label: 'Compartir',  action: () => shareSong(currentSong) },
            { Icon: Download,  label: 'Descargar',  action: () => downloadSong(currentSong) },
            { Icon: Mic2,      label: 'Letra',      action: () => setPanel('lyrics') },
            { Icon: ListMusic, label: 'Cola',       action: () => setPanel('queue') },
          ].map(({ Icon, label, action }) => (
            <button key={label} onClick={action}
                    className="flex flex-col items-center gap-1.5 text-slate-500 hover:text-purple-400 active:scale-90 transition-all">
              <div className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[9px] font-semibold">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Paneles deslizables ── */}
      {panel === 'queue'   && <QueuePanel  onClose={() => setPanel(null)} />}
      {panel === 'lyrics'  && <LyricsPanel song={currentSong} onClose={() => setPanel(null)} />}
      {panel === 'options' && (
        <div className="absolute inset-0 z-10" onClick={() => setPanel(null)}>
          <div onClick={e => e.stopPropagation()}>
            <OptionsMenu song={currentSong} onClose={() => setPanel(null)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default NowPlaying;
