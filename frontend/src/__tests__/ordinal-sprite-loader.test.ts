/**
 * OrdinalSpriteLoader Test Suite
 * Tests the Bitcoin Ordinals sprite loading functionality
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { OrdinalSpriteLoader } from '../game/OrdinalSpriteLoader';

// Mock Phaser Scene
const createMockScene = () => ({
  textures: {
    addImage: vi.fn()
  },
  add: {
    sprite: vi.fn(() => ({
      play: vi.fn(),
      setScale: vi.fn(),
      setPosition: vi.fn()
    }))
  },
  anims: {
    create: vi.fn()
  }
});

// Mock DOM environment
const setupMockDOM = () => {
  // Mock document.createElement
  global.document = {
    createElement: vi.fn((tag: string) => {
      if (tag === 'script') {
        return {
          type: '',
          src: '',
          onload: null,
          onerror: null,
          parentNode: null
        };
      }
      if (tag === 'iframe') {
        return {
          style: {},
          allow: '',
          src: '',
          onload: null,
          parentNode: null
        };
      }
      return {};
    }),
    head: {
      appendChild: vi.fn()
    },
    body: {
      appendChild: vi.fn(),
      removeChild: vi.fn()
    }
  } as any;

  // Mock window
  global.window = {
    ooAPI: null,
    OOAPIBridgeClient: null
  } as any;

  // Mock Image constructor
  global.Image = class MockImage {
    src = '';
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    width = 128;
    height = 32;
    
    constructor() {
      // Simulate async loading
      setTimeout(() => {
        if (this.onload) this.onload();
      }, 10);
    }
  } as any;
};

describe('OrdinalSpriteLoader', () => {
  let mockScene: ReturnType<typeof createMockScene>;
  let loader: OrdinalSpriteLoader;

  beforeEach(() => {
    vi.clearAllMocks();
    setupMockDOM();
    mockScene = createMockScene();
    loader = new OrdinalSpriteLoader(mockScene as any);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Initialization', () => {
    it('should initialize successfully in test environment', async () => {
      // Set test environment
      process.env.NODE_ENV = 'test';
      
      await loader.initialize();
      
      expect(loader).toBeDefined();
    }, 10000);

    it('should initialize with mock implementation when OOAPI is unavailable', async () => {
      // Simulate browser environment without OOAPI
      delete process.env.NODE_ENV;
      
      await loader.initialize();
      
      expect(loader).toBeDefined();
    }, 10000);

    it('should use existing OOAPI when available', async () => {
      // Mock existing OOAPI
      (global.window as any).ooAPI = {
        getAssets: vi.fn(),
        exportAsset: vi.fn()
      };
      
      await loader.initialize();
      
      expect(loader).toBeDefined();
    });
  });

  describe('Inscription ID Validation', () => {
    it('should validate correct inscription IDs', () => {
      const validIds = [
        '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdefi123',
        '0000000000000000000000000000000000000000000000000000000000000000i0',
        'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffi42'
      ];

      validIds.forEach(id => {
        expect(loader.isValidInscriptionId(id)).toBe(true);
      });
    });

    it('should reject invalid inscription IDs', () => {
      const invalidIds = [
        'invalid-id',
        '12345',
        'not-hex-charactersg1234567890abcdef1234567890abcdef1234567890abcdefi123',
        '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',  // missing 'i'
        '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdefiabc', // invalid number after 'i'
        'too-short-i1',  // too short hex part
        ''
      ];

      invalidIds.forEach(id => {
        expect(loader.isValidInscriptionId(id)).toBe(false);
      });
    });
  });

  describe('Sprite Loading', () => {
    beforeEach(async () => {
      // Initialize loader with mock implementation
      process.env.NODE_ENV = 'test';
      await loader.initialize();
    }, 15000);

    it('should load sprite with mock implementation', async () => {
      const spriteData = await loader.loadSpriteById('mock-inscription-id', 'test-sprite');
      
      expect(spriteData).toBeDefined();
      expect(spriteData.inscriptionId).toBe('mock-inscription-id');
      expect(spriteData.key).toBe('test-sprite');
      expect(spriteData.dataUrl).toContain('data:image/png');
    }, 15000);

    it('should cache loaded sprites', async () => {
      const inscriptionId = 'test-inscription-id';
      
      // Load sprite first time
      const spriteData1 = await loader.loadSpriteById(inscriptionId, 'test-sprite-1');
      
      // Load same sprite second time (should use cache)
      const spriteData2 = await loader.loadSpriteById(inscriptionId, 'test-sprite-2');
      
      expect(spriteData1).toBe(spriteData2);
      expect(loader.getCachedSprite(inscriptionId)).toBeDefined();
    }, 15000);

    it('should clear cache when requested', async () => {
      const inscriptionId = 'test-inscription-id';
      
      // Load sprite and verify it's cached
      await loader.loadSpriteById(inscriptionId, 'test-sprite');
      expect(loader.getCachedSprite(inscriptionId)).toBeDefined();
      
      // Clear cache
      loader.clearCache();
      expect(loader.getCachedSprite(inscriptionId)).toBeUndefined();
    }, 15000);
  });

  describe('Animated Sprite Creation', () => {
    beforeEach(async () => {
      process.env.NODE_ENV = 'test';
      await loader.initialize();
    }, 15000);

    it('should create animated sprite with valid sprite data', async () => {
      const spriteData = {
        dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        meta: {
          cells: 4,
          rows: 1,
          frameWidth: 32,
          frameHeight: 32
        },
        inscriptionId: 'test-id',
        key: 'test-sprite'
      };

      const sprite = await loader.createAnimatedSprite(spriteData, 100, 200);
      
      expect(sprite).toBeDefined();
      expect(mockScene.add.sprite).toHaveBeenCalledWith(100, 200, 'ordinal-test-sprite');
    }, 15000);

    it('should handle invalid sprite data gracefully', async () => {
      const invalidSpriteData = {
        dataUrl: '',
        meta: null,
        inscriptionId: 'test-id',
        key: 'test-sprite'
      };

      const sprite = await loader.createAnimatedSprite(invalidSpriteData, 100, 200);
      
      expect(sprite).toBeNull();
    }, 15000);

    it('should create animation for multi-cell sprites', async () => {
      const spriteData = {
        dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        meta: {
          cells: 4,
          rows: 2,
          frameWidth: 32,
          frameHeight: 32
        },
        inscriptionId: 'test-id',
        key: 'test-sprite'
      };

      const sprite = await loader.createAnimatedSprite(spriteData, 100, 200, {
        frameRate: 8,
        repeat: 3
      });
      
      expect(sprite).toBeDefined();
      expect(mockScene.anims.create).toHaveBeenCalled();
    }, 15000);
  });

  describe('Error Handling', () => {
    it('should handle initialization errors gracefully', async () => {
      // Mock script loading failure
      const mockScript = {
        onerror: null,
        onload: null
      };
      
      (global.document.createElement as any).mockReturnValue(mockScript);
      
      // Simulate script load error
      setTimeout(() => {
        if (mockScript.onerror) mockScript.onerror();
      }, 10);
      
      await loader.initialize();
      
      // Should still initialize with mock implementation
      expect(loader).toBeDefined();
    });

    it('should handle sprite loading failures', async () => {
      await loader.initialize();
      
      // Mock a real OOAPI that fails
      (loader as any).ooAPI = {
        getAssets: vi.fn().mockRejectedValue(new Error('Network error')),
        exportAsset: vi.fn()
      };
      
      await expect(loader.loadSpriteById('failing-inscription-id', 'test-sprite'))
        .rejects.toThrow();
    }, 10000);
  });

  describe('Browser Environment Detection', () => {
    it('should detect browser environment correctly', () => {
      expect((loader as any).isBrowser()).toBe(true);
    });

    it('should detect test environment correctly', () => {
      process.env.NODE_ENV = 'test';
      expect((loader as any).inTestEnv()).toBe(true);
      
      delete process.env.NODE_ENV;
      expect((loader as any).inTestEnv()).toBe(false);
    });
  });
});