import { vi } from 'vitest';

// Mock Phaser to avoid WebGL context creation in tests
vi.mock('phaser', () => {
  class FakeScene {
    constructor(config: any) {
      console.log('Mock Phaser.Scene created with config:', config);
    }
    
    // Mock scene methods
    add = {
      image: vi.fn(() => ({ setScale: vi.fn(), setPosition: vi.fn(), setInteractive: vi.fn() })),
      sprite: vi.fn(() => ({ setScale: vi.fn(), setPosition: vi.fn(), setInteractive: vi.fn(), play: vi.fn() })),
      text: vi.fn(() => ({ setOrigin: vi.fn(), setText: vi.fn() })),
      rectangle: vi.fn(() => ({ setStrokeStyle: vi.fn(), setInteractive: vi.fn(), setTint: vi.fn(), clearTint: vi.fn() })),
      circle: vi.fn(() => ({ setStrokeStyle: vi.fn() })),
      video: vi.fn(() => ({ setScale: vi.fn(), setLoop: vi.fn(), play: vi.fn() })),
      container: vi.fn(() => ({ add: vi.fn() }))
    };
    
    load = {
      image: vi.fn(),
      video: vi.fn()
    };
    
    textures = {
      addImage: vi.fn()
    };
    
    anims = {
      create: vi.fn()
    };
    
    children = {
      removeAll: vi.fn()
    };
  }

  class FakeGame { 
    constructor(config: any) {
      console.log('Mock Phaser.Game created with config:', config);
    } 
    destroy() {
      console.log('Mock Phaser.Game destroyed');
    } 
    public events = { 
      off() {
        console.log('Mock Phaser.Game events.off() called');
      } 
    }
    public scene = {
      getScene: vi.fn(() => new FakeScene({}))
    }
  }

  return { 
    default: { 
      AUTO: 'AUTO', 
      CANVAS: 'CANVAS', 
      Game: FakeGame,
      Scene: FakeScene,
      Scale: {
        FIT: 'FIT',
        CENTER_BOTH: 'CENTER_BOTH'
      }
    } 
  };
});

// Mock browser APIs that might not be available in test environment
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock Image constructor
global.Image = class {
  src: string = '';
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  
  constructor() {
    // Simulate successful image load after a short delay
    setTimeout(() => {
      if (this.onload) {
        this.onload();
      }
    }, 10);
  }
} as any;

// Mock document.createElement for iframe creation
const originalCreateElement = document.createElement;
document.createElement = function(tagName: string) {
  if (tagName.toLowerCase() === 'iframe') {
    const iframe = originalCreateElement.call(document, tagName) as HTMLIFrameElement;
    // Mock iframe onload
    setTimeout(() => {
      if (iframe.onload) {
        iframe.onload(new Event('load') as any);
      }
    }, 10);
    return iframe;
  }
  return originalCreateElement.call(document, tagName);
};

// Mock fetch for server config
global.fetch = vi.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve({ test: 'config' }),
  })
) as any;
