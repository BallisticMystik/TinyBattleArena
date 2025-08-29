import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Game } from '../game/Game';
import { OrdinalSpriteLoader } from '../game/OrdinalSpriteLoader';

// Mock scene for testing
const mockScene = {
  textures: {
    addImage: vi.fn(),
  },
  add: {
    sprite: vi.fn(() => ({
      setScale: vi.fn(),
      setPosition: vi.fn(),
      play: vi.fn(),
    })),
  },
  anims: {
    create: vi.fn(),
  },
};

describe('Phaser Integration Tests', () => {
  let game: Game;

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    
    // Set up OOAPI mock for tests
    if (typeof window !== 'undefined') {
      (Object.assign(window as any, {
        OOAPIBridgeClient: class {
          async getAssets() { 
            return [{ 
              id: 'fake', 
              type: 'SPRITE', 
              data: { rows: 1, cells: 4, frameWidth: 32, frameHeight: 32 } 
            }]; 
          }
          async exportAsset() { 
            return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='; 
          }
        },
        OrdinalType: { SPRITE: 'SPRITE' },
      }));
    }
  });

  afterEach(() => {
    if (game) {
      game.destroy();
    }
  });

  it('should create a Game instance without WebGL context in test environment', () => {
    expect(() => {
      game = new Game();
    }).not.toThrow();

    expect(game).toBeDefined();
    expect(game.getGame()).toBeDefined();
  });

  it('should initialize OrdinalSpriteLoader in test environment', async () => {
    const loader = new OrdinalSpriteLoader(mockScene as any);
    
    // Should not throw and should complete quickly
    await expect(loader.initialize()).resolves.not.toThrow();
    
    // Verify it's initialized
    expect(loader).toBeDefined();
  }, 1000); // 1 second timeout

  it('should validate inscription IDs correctly', () => {
    const loader = new OrdinalSpriteLoader(mockScene as any);
    
    const validId = '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdefi123';
    const invalidId = 'invalid-id';
    
    expect(loader.isValidInscriptionId(validId)).toBe(true);
    expect(loader.isValidInscriptionId(invalidId)).toBe(false);
  });

  it('should handle cache operations', () => {
    const loader = new OrdinalSpriteLoader(mockScene as any);
    
    expect(loader.getCachedSprite('test-id')).toBeUndefined();
    
    loader.clearCache();
    // Should not throw
    expect(loader.getCachedSprite('test-id')).toBeUndefined();
  });
});
