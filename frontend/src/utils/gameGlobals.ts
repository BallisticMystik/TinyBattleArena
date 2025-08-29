/**
 * Game Globals - Global variables and utilities for the game
 * Ensures compatibility with existing game code that expects certain globals
 */

// Rarity colors for weapons
export const RARITY_COLORS = {
  common: '#ffffff',
  uncommon: '#1eff00',
  rare: '#0070dd',
  epic: '#a335ee',
  legendary: '#ff8000',
  mythic: '#ff0000'
};

// Tiny Tools Traits - Weapon definitions
export const TINY_TOOLS_TRAITS = {
  // Example weapon definitions - you can expand this
  sword: {
    name: 'Iron Sword',
    type: 'weapon',
    damage: 15,
    speed: 8,
    rarity: 'common',
    traits: ['sharp', 'durable']
  },
  axe: {
    name: 'Battle Axe',
    type: 'weapon',
    damage: 20,
    speed: 6,
    rarity: 'uncommon',
    traits: ['heavy', 'crushing']
  },
  dagger: {
    name: 'Steel Dagger',
    type: 'weapon',
    damage: 12,
    speed: 10,
    rarity: 'common',
    traits: ['fast', 'precise']
  },
  hammer: {
    name: 'War Hammer',
    type: 'weapon',
    damage: 25,
    speed: 4,
    rarity: 'rare',
    traits: ['powerful', 'armor-piercing']
  }
};

// Atlas configuration for sprite management
export const ATLAS_CONFIG = {
  layout: {
    groundLevel: 450,
    playerStartX: 200,
    opponentStartX: 600
  },
  ui: {
    buttonBlock: { x: 100, y: 500 },
    buttonDodge: { x: 200, y: 500 },
    buttonAttack: { x: 300, y: 500 },
    healthPlayer: { x: 100, y: 100 },
    healthOpponent: { x: 700, y: 100 },
    manaBar: { x: 400, y: 550 },
    clock: { x: 400, y: 50 }
  }
};

// Initialize global variables for compatibility
export function initializeGameGlobals() {
  // Make these available globally for compatibility with existing code
  (window as any).RARITY_COLORS = RARITY_COLORS;
  (window as any).TINY_TOOLS_TRAITS = TINY_TOOLS_TRAITS;
  (window as any).ATLAS_CONFIG = ATLAS_CONFIG;
  
  console.log('Game globals initialized');
}

// Clean up global variables
export function cleanupGameGlobals() {
  delete (window as any).RARITY_COLORS;
  delete (window as any).TINY_TOOLS_TRAITS;
  delete (window as any).ATLAS_CONFIG;
  
  console.log('Game globals cleaned up');
}
