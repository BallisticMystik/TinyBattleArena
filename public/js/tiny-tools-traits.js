/**
 * TinyTools Traits System
 * 
 * Defines traits, properties, and metadata for TinyTools items.
 * Used to dynamically populate sprite loaders with item information.
 */

const TINY_TOOLS_TRAITS = {
    // Weapons
    'Mj├╕lnir': {
        name: 'Mj├╕lnir',
        type: 'weapon',
        damage: 25,
        speed: 3,
        rarity: 'legendary',
        traits: ['lightning', 'thunder', 'divine'],
        description: 'Thor\'s legendary hammer',
        image: '/TinyTools/larger/_0000s_0002_Mj├╕lnir.png'
    },
    'BTC-hammer': {
        name: 'BTC Hammer',
        type: 'weapon',
        damage: 20,
        speed: 4,
        rarity: 'epic',
        traits: ['crypto', 'digital', 'blockchain'],
        description: 'Digital hammer of the future',
        image: '/TinyTools/larger/_0000s_0003_BTC-hammer.png'
    },
    'Plasma-pike': {
        name: 'Plasma Pike',
        type: 'weapon',
        damage: 18,
        speed: 5,
        rarity: 'rare',
        traits: ['energy', 'plasma', 'tech'],
        description: 'High-energy plasma weapon',
        image: '/TinyTools/larger/_0000s_0005_Plasma-pike.png'
    },
    'Nano-needle': {
        name: 'Nano Needle',
        type: 'weapon',
        damage: 15,
        speed: 8,
        rarity: 'uncommon',
        traits: ['nano', 'precise', 'stealth'],
        description: 'Ultra-precise nano weapon',
        image: '/TinyTools/larger/_0000s_0004_Nano-needle.png'
    },
    'Axe': {
        name: 'Axe',
        type: 'weapon',
        damage: 22,
        speed: 4,
        rarity: 'common',
        traits: ['brutal', 'viking', 'chopping'],
        description: 'Classic viking axe',
        image: '/TinyTools/larger/_0000s_0012_Axe.png'
    },
    'Sword': {
        name: 'Sword',
        type: 'weapon',
        damage: 20,
        speed: 5,
        rarity: 'common',
        traits: ['sharp', 'balanced', 'classic'],
        description: 'Traditional battle sword',
        image: '/TinyTools/larger/_0000s_0018_Sword.png'
    },

    // Magical Items
    'Antimatter-wand': {
        name: 'Antimatter Wand',
        type: 'magical',
        power: 30,
        mana: 25,
        rarity: 'legendary',
        traits: ['antimatter', 'destruction', 'cosmic'],
        description: 'Wand of pure destruction',
        image: '/TinyTools/larger/_0000s_0009_Antimatter-wand.png'
    },
    'Quantum-quill': {
        name: 'Quantum Quill',
        type: 'magical',
        power: 18,
        mana: 15,
        rarity: 'rare',
        traits: ['quantum', 'writing', 'knowledge'],
        description: 'Quill that writes reality',
        image: '/TinyTools/larger/_0000s_0006_Quantum-quill.png'
    },
    'Primestav': {
        name: 'Primestav',
        type: 'magical',
        power: 22,
        mana: 20,
        rarity: 'epic',
        traits: ['prime', 'magical', 'ancient'],
        description: 'Ancient magical staff',
        image: '/TinyTools/larger/_0000s_0001_Primestav.png'
    },

    // Consumables
    'Elixir': {
        name: 'Elixir',
        type: 'consumable',
        healing: 50,
        duration: 30,
        rarity: 'rare',
        traits: ['healing', 'potion', 'magical'],
        description: 'Magical healing elixir',
        image: '/TinyTools/larger/_0000s_0019_Elixir.png'
    },
    'Mushroom': {
        name: 'Mushroom',
        type: 'consumable',
        healing: 20,
        duration: 10,
        rarity: 'common',
        traits: ['nature', 'healing', 'organic'],
        description: 'Mystical healing mushroom',
        image: '/TinyTools/larger/_0000s_0007_Mushroom.png'
    },
    'Beer': {
        name: 'Beer',
        type: 'consumable',
        healing: 10,
        duration: 5,
        rarity: 'common',
        traits: ['viking', 'social', 'refreshment'],
        description: 'Viking\'s favorite drink',
        image: '/TinyTools/larger/_0000s_0017_Beer.png'
    },
    'BubbleTea': {
        name: 'Bubble Tea',
        type: 'consumable',
        healing: 15,
        duration: 8,
        rarity: 'uncommon',
        traits: ['modern', 'sweet', 'refreshing'],
        description: 'Modern refreshment',
        image: '/TinyTools/larger/_0000s_0010_BubbleTea.png'
    },

    // Artifacts
    'Gem-stone': {
        name: 'Gem Stone',
        type: 'artifact',
        power: 15,
        rarity: 'rare',
        traits: ['precious', 'magical', 'sparkling'],
        description: 'Magical gemstone',
        image: '/TinyTools/larger/_0000s_0014_Gem-stone.png'
    },
    'Diamond': {
        name: 'Diamond',
        type: 'artifact',
        power: 20,
        rarity: 'epic',
        traits: ['precious', 'hard', 'brilliant'],
        description: 'Precious diamond',
        image: '/TinyTools/larger/_0000s_0011_Diamond.png'
    },
    'Rock': {
        name: 'Rock',
        type: 'artifact',
        power: 5,
        rarity: 'common',
        traits: ['solid', 'basic', 'reliable'],
        description: 'Simple but reliable',
        image: '/TinyTools/larger/_0000s_0016_Rock.png'
    },

    // Tools
    'Key': {
        name: 'Key',
        type: 'tool',
        utility: 25,
        rarity: 'uncommon',
        traits: ['unlocking', 'access', 'mystery'],
        description: 'Unlocks hidden secrets',
        image: '/TinyTools/larger/_0000s_0008_Key.png'
    },
    'Game-boy': {
        name: 'Game Boy',
        type: 'tool',
        utility: 20,
        rarity: 'rare',
        traits: ['retro', 'gaming', 'nostalgic'],
        description: 'Classic gaming device',
        image: '/TinyTools/larger/_0000s_0013_Game-boy.png'
    },
    'Laptop': {
        name: 'Laptop',
        type: 'tool',
        utility: 30,
        rarity: 'epic',
        traits: ['modern', 'computing', 'versatile'],
        description: 'Modern computing device',
        image: '/TinyTools/larger/_0000s_0015_Laptop.png'
    },

    // Companions
    'Hugin': {
        name: 'Hugin',
        type: 'companion',
        loyalty: 100,
        rarity: 'legendary',
        traits: ['raven', 'wisdom', 'divine'],
        description: 'Odin\'s wise raven',
        image: '/TinyTools/larger/_0000s_0000_Hugin.png'
    }
};

// Rarity colors
const RARITY_COLORS = {
    'common': 0x808080,    // Gray
    'uncommon': 0x00FF00,  // Green
    'rare': 0x0080FF,      // Blue
    'epic': 0x8000FF,      // Purple
    'legendary': 0xFF8000  // Orange
};

// Trait colors
const TRAIT_COLORS = {
    'weapon': 0xFF0000,    // Red
    'magical': 0x8000FF,   // Purple
    'consumable': 0x00FF00, // Green
    'artifact': 0xFF8000,  // Orange
    'tool': 0x0080FF,      // Blue
    'companion': 0xFFD700  // Gold
};

// Export for global access
window.TINY_TOOLS_TRAITS = TINY_TOOLS_TRAITS;
window.RARITY_COLORS = RARITY_COLORS;
window.TRAIT_COLORS = TRAIT_COLORS;
