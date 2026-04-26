import React from 'react';
import { Home, Search, Library, Download, Heart } from 'lucide-react';

const TABS = [
  { id: 'inicio',     label: 'Inicio',     Icon: Home },
  { id: 'buscar',     label: 'Buscar',     Icon: Search },
  { id: 'biblioteca', label: 'Biblioteca', Icon: Library },
  { id: 'descargas',  label: 'Descargas',  Icon: Download },
  { id: 'favoritos',  label: 'Favoritos',  Icon: Heart },
];

const BottomNav = ({ activePage, setActivePage }) => (
  <nav style={{ background: '#0f172a', borderTop: '1px solid rgba(255,255,255,.07)' }}
       className="flex items-stretch justify-around">
    {TABS.map(({ id, label, Icon }) => {
      const active = activePage === id;
      return (
        <button
          key={id}
          onClick={() => setActivePage(id)}
          className={`flex flex-col items-center justify-center flex-1 gap-0.5
                      transition-all duration-200 active:scale-95
                      ${active ? 'text-purple-400' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <div className={`flex items-center justify-center w-8 h-6 rounded-full transition-all
                          ${active ? 'bg-purple-500/15' : ''}`}>
            <Icon className={`w-5 h-5 transition-all ${active ? 'scale-110' : ''}`} />
          </div>
          <span className={`text-[9px] font-semibold tracking-wide leading-none
                           ${active ? 'text-purple-300' : ''}`}>
            {label}
          </span>
        </button>
      );
    })}
  </nav>
);

export default BottomNav;
