import Phaser from 'phaser';
import { GameScene } from './GameScene';

/**
 * TinyBattleArenaPro - Main Game Class
 * 
 * Vite-compatible Phaser game initialization
 */

export class Game {
    private game: Phaser.Game;
    private config: Phaser.Types.Core.GameConfig;

    constructor() {
        // Detect test environment to use Canvas instead of WebGL
        const isTestEnv = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
        
        this.config = {
            type: isTestEnv ? Phaser.CANVAS : Phaser.AUTO, // Use Canvas in tests to avoid WebGL contexts
            parent: 'game-canvas',
            width: 800,
            height: 600,
            backgroundColor: '#2F4F2F',
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { x: 0, y: 0 },
                    debug: false
                }
            },
            scene: GameScene,
            // Vite-specific configurations
            scale: {
                mode: Phaser.Scale.FIT,
                autoCenter: Phaser.Scale.CENTER_BOTH
            },
            render: {
                pixelArt: true,
                antialias: false,
                powerPreference: 'low-power',
                // WebGL context attrs (Phaser forwards to getContext()):
                transparent: false,
                premultipliedAlpha: false,
                preserveDrawingBuffer: false,
                failIfMajorPerformanceCaveat: true,
            }
        };

        this.game = new Phaser.Game(this.config);
    }

    // Method to destroy the game instance
    destroy() {
        if (this.game) {
            // Defensive: remove scene listeners
            this.game.events?.off?.(null, null, null);
            this.game.destroy(true);
        }
    }

    // Method to get the game instance
    getGame(): Phaser.Game {
        return this.game;
    }

    // Method to get the current scene
    getCurrentScene(): GameScene {
        return this.game.scene.getScene('GameScene') as GameScene;
    }
}
