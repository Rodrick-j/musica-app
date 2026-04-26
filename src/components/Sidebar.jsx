import React, { useState } from 'react';
import { Home, Search, Library, Download, PlusCircle, Heart, Music, TrendingUp } from 'lucide-react';
import { useMusic } from '../context/MusicContext';

const SidebarItem = ({ icon: Icon, label, active = false, onClick }) => (
  <div
    onClick={onClick}
    className={`flex items-center gap-4 px-6 py-3 cursor-pointer transition-all duration-300 group rounded-lg mx-2 ${
      active
        ? 'bg-white/10 text-white'
        : 'text-slate-400 hover:text-white hover:bg-white/5'
    }`}
  >
    <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-purple-400' : 'group-hover:text-purple-400'}`} />
    <span className="font-medium text-sm truncate">{label}</span>
    {active && <div className="ml-auto w-1 h-4 bg-purple-500 rounded-full" />}
  </div>
);

const Sidebar = ({ activePage, setActivePage }) => {
  return (
    <aside className="h-full border-r border-slate-800/60 bg-slate-950 flex flex-col py-6">
      {/* Logo */}
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
          <Music className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
          VibeStream
        </h1>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 space-y-1">
        <div className="px-6 mb-3">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Menú</p>
        </div>

        <SidebarItem icon={Home}     label="Inicio"        active={activePage === 'inicio'}     onClick={() => setActivePage('inicio')} />
        <SidebarItem icon={Search}   label="Buscar"        active={activePage === 'buscar'}     onClick={() => setActivePage('buscar')} />
        <SidebarItem icon={Library}  label="Tu Biblioteca" active={activePage === 'biblioteca'} onClick={() => setActivePage('biblioteca')} />
        <SidebarItem icon={Download} label="Descargas"     active={activePage === 'descargas'}  onClick={() => setActivePage('descargas')} />
        <SidebarItem icon={TrendingUp} label="Tendencias"  active={activePage === 'tendencias'} onClick={() => setActivePage('tendencias')} />

        <div className="px-6 pt-6 mb-3">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Listas de Reproducción</p>
        </div>

        <SidebarItem icon={PlusCircle} label="Crear Playlist"          active={activePage === 'nueva-playlist'} onClick={() => setActivePage('nueva-playlist')} />
        <SidebarItem icon={Heart}      label="Canciones que te gustan" active={activePage === 'favoritos'}      onClick={() => setActivePage('favoritos')} />
      </nav>

      {/* Upgrade Card */}
      <div className="px-4 pt-4">
        <div className="p-4 rounded-xl bg-gradient-to-br from-purple-900/40 to-pink-900/40 border border-purple-500/20">
          <p className="text-xs font-semibold text-purple-300 mb-1">🎵 Mejora tu experiencia</p>
          <p className="text-xs text-slate-400 mb-3">Sin anuncios, calidad máxima</p>
          <button className="text-xs font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full w-full hover:opacity-90 transition-opacity shadow-lg">
            Obtener Premium
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
