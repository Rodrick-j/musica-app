import React, { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Heart, ChevronUp } from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import NowPlaying from './NowPlaying';

const Player = () => {
  const { currentSong, isPlaying, togglePlay, progress, duration, seek,
          playNext, playPrev } = useMusic();
  const [showFullPlayer, setShowFullPlayer] = useState(false);

  if (!currentSong) return null;

  const fmt = (s) => {
    if (!s || isNaN(s) || !isFinite(s)) return '0:00';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <>
      {/* ── Mini Player (siempre visible) ── */}
      <footer
        className="flex flex-col justify-center px-3"
        style={{ background: '#111827', borderTop: '1px solid rgba(255,255,255,.08)' }}
      >
        {/* Barra de progreso — clickable para abrir player completo */}
        <div
          className="relative h-0.5 bg-slate-800 rounded-full mt-2 mb-1.5 cursor-pointer"
          onClick={() => setShowFullPlayer(true)}
        >
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
            style={{ width: `${(progress * 100).toFixed(1)}%` }}
          />
          <input
            type="range" min="0" max="1" step="0.001" value={progress}
            onChange={e => seek(parseFloat(e.target.value))}
            onClick={e => e.stopPropagation()}
            className="absolute inset-0 w-full opacity-0 cursor-pointer"
          />
        </div>

        {/* Tiempos */}
        <div className="flex justify-between mb-1.5 px-0.5">
          <span className="text-[9px] text-slate-600">{fmt(progress * duration)}</span>
          <span className="text-[9px] text-slate-600">{fmt(duration)}</span>
        </div>

        {/* Fila: info | controles centrados | ♥ */}
        <div
          className="grid items-center w-full overflow-hidden gap-2 mb-1"
          style={{ gridTemplateColumns: '1fr auto 1fr' }}
        >
          {/* IZQUIERDA — portada + info, clickable para abrir player */}
          <div
            className="flex items-center gap-2 min-w-0 cursor-pointer"
            onClick={() => setShowFullPlayer(true)}
          >
            <div className="relative flex-shrink-0">
              <img
                src={currentSong.cover} alt=""
                className="w-9 h-9 rounded-xl object-cover shadow-md"
              />
              {/* Indicador "en vivo" si reproduce */}
              {isPlaying && (
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-purple-500
                                 rounded-full border-2 border-slate-900 animate-pulse" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-white truncate leading-snug">
                {currentSong.title}
              </p>
              <p className="text-[10px] text-slate-400 truncate leading-snug">
                {currentSong.artist}
              </p>
            </div>
          </div>

          {/* CENTRO — controles */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={playPrev} className="text-slate-400 hover:text-white transition-colors p-1">
              <SkipBack className="w-5 h-5 fill-current" />
            </button>
            <button
              onClick={togglePlay}
              className="w-9 h-9 rounded-full bg-white flex items-center justify-center
                         text-black hover:scale-105 active:scale-95 transition-all shadow-lg"
            >
              {isPlaying
                ? <Pause className="w-4 h-4 fill-current" />
                : <Play  className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <button onClick={playNext} className="text-slate-400 hover:text-white transition-colors p-1">
              <SkipForward className="w-5 h-5 fill-current" />
            </button>
          </div>

          {/* DERECHA — ♥ + flecha arriba */}
          <div className="flex items-center justify-end gap-1">
            <button className="text-slate-500 hover:text-pink-400 transition-colors p-1">
              <Heart className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowFullPlayer(true)}
              className="text-slate-600 hover:text-purple-400 transition-colors p-1"
              title="Ver reproductor completo"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* ── Pantalla completa de reproducción ── */}
      {showFullPlayer && (
        <NowPlaying onClose={() => setShowFullPlayer(false)} />
      )}
    </>
  );
};

export default Player;
