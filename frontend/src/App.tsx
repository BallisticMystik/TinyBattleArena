import React, { useState } from 'react';
import './App.css';
import { PhaserGame } from './components/PhaserGame';
import { Game } from './game/Game';

function App() {
  const [showGame, setShowGame] = useState(false);
  const [gameInstance, setGameInstance] = useState<Game | null>(null);

  const enterArena = () => setShowGame(true);

  return (
    <div className="App">
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="nav-brand">Tiny Battle Arena</div>

          {/* Dev dropdown (small + out of the way) */}
          <details className="dev-dropdown">
            <summary>Dev</summary>
            <div className="dev-menu">
              <button onClick={() => location.reload()}>Reload</button>
              <div className="dev-line"><span>Phaser</span><span>v3</span></div>
              <div className="dev-muted">Diagnostics moved here.</div>
            </div>
          </details>
        </div>
      </nav>

      {!showGame ? (
        // -------- LANDING --------
        <div className="landing">
          <div className="raven" aria-hidden="true" />
          <div className="skull-card small-square centered">
            <div className="skull-image-container">
              {/* your image path */}
              <img className="skull-image" src="/images/skullbackground.png" alt="Arena" />
            </div>

            {/* Title overlay that auto-fits using container queries */}
            <div className="title-overlay">
              <div className="main-title">Tiny Vikings</div>
              <div className="subtitle">Tiny Battle Arena</div>
            </div>
          </div>

          <button className="enter-arena-btn" onClick={enterArena}>Enter Arena</button>
        </div>
      ) : (
        // -------- GAME PAGE --------
        <div className="game-container" id="game-canvas">
          <PhaserGame
            onGameReady={(g) => setGameInstance(g)}
            onGameError={(e) => console.error('Game error', e)}
          />
        </div>
      )}
    </div>
  );
}

export default App;
