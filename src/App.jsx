import React, { useState } from 'react';
import BottomNav from './components/BottomNav';
import MainView from './components/MainView';
import Player from './components/Player';

function App() {
  const [activePage, setActivePage] = useState('inicio');

  return (
    <div className="app-container">
      <MainView activePage={activePage} setActivePage={setActivePage} />
      <Player />
      <BottomNav activePage={activePage} setActivePage={setActivePage} />
    </div>
  );
}

export default App;
