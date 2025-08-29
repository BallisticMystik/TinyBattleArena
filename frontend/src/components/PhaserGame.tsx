import React, { useEffect, useRef, useState } from 'react';
import { Game } from '../game/Game';
import { initializeGameGlobals, cleanupGameGlobals } from '../utils/gameGlobals';

interface PhaserGameProps {
  onGameReady?: (game: Game) => void;
  onGameError?: (error: Error) => void;
}

export const PhaserGame: React.FC<PhaserGameProps> = ({ 
  onGameReady, 
  onGameError 
}) => {
  const gameRef = useRef<Game | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Guard against re-initialization
    if (!canvasRef.current || gameRef.current) return;

    let game: Game | null = null;

    const initializeGame = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Initialize game globals first
        initializeGameGlobals();

        // Wait for DOM to be ready
        if (!canvasRef.current) {
          throw new Error('Canvas container not found');
        }

        // Create status text element if it doesn't exist
        let statusText = document.getElementById('status-text');
        if (!statusText) {
          statusText = document.createElement('div');
          statusText.id = 'status-text';
          statusText.style.position = 'absolute';
          statusText.style.top = '10px';
          statusText.style.left = '10px';
          statusText.style.color = 'white';
          statusText.style.fontFamily = 'Arial, sans-serif';
          statusText.style.fontSize = '14px';
          statusText.style.zIndex = '1000';
          document.body.appendChild(statusText);
        }

        // Initialize the game
        game = new Game();
        gameRef.current = game;

        // Wait a bit for the game to initialize
        await new Promise(resolve => setTimeout(resolve, 100));

        setIsLoading(false);
        
        if (onGameReady) {
          onGameReady(game);
        }

        console.log('Phaser game initialized successfully');

      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        console.error('Failed to initialize Phaser game:', error);
        setError(error.message);
        setIsLoading(false);
        
        if (onGameError) {
          onGameError(error);
        }
      }
    };

    initializeGame();

    // HMR support for development
    if (import.meta && import.meta.hot) {
      import.meta.hot.dispose(() => {
        if (gameRef.current) {
          gameRef.current.destroy();
          gameRef.current = null;
        }
      });
    }

    // Cleanup function
    return () => {
      if (gameRef.current) {
        // Defensive: remove scene listeners
        const phaserGame = gameRef.current.getGame();
        phaserGame?.events?.off?.();
        // Destroy canvas + renderer
        gameRef.current.destroy();
        gameRef.current = null;
      }
      
      // Remove status text element
      const statusText = document.getElementById('status-text');
      if (statusText && statusText.parentNode) {
        statusText.parentNode.removeChild(statusText);
      }

      // Clean up game globals
      cleanupGameGlobals();
    };
  }, []); // Empty dependency array to ensure single initialization

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {isLoading && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'white',
          fontSize: '18px',
          fontFamily: 'Arial, sans-serif',
          zIndex: 1000
        }}>
          Loading Tiny Battle Arena...
        </div>
      )}
      
      {error && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'red',
          fontSize: '16px',
          fontFamily: 'Arial, sans-serif',
          textAlign: 'center',
          zIndex: 1000
        }}>
          Error: {error}
        </div>
      )}
      
      <div 
        ref={canvasRef}
        id="game-canvas"
        style={{
          width: '100%',
          height: '100%',
          display: isLoading ? 'none' : 'block'
        }}
      />
    </div>
  );
};
