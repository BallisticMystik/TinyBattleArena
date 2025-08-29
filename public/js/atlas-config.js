/**
 * TinyBattleArenaPro - Atlas Configuration
 * 
 * Defines sprite regions and animations for the Viking battle game.
 * This atlas configuration maps individual sprites to regions within larger texture sheets.
 */

const ATLAS_CONFIG = {
    // Main texture atlas dimensions
    atlasWidth: 1024,
    atlasHeight: 1024,
    
    // Sprite definitions with regions and metadata
    sprites: {
        // Background assets
        'background-blood': {
            x: 0, y: 0, width: 512, height: 512,
            source: '/images/bloodrena.jpg'
        },
        'intro-photo': {
            x: 0, y: 0, width: 400, height: 300,
            source: '/images/intro.png'
        },
        
        // Fighter poses
        'fighter-attack': {
            x: 0, y: 512, width: 128, height: 128,
            source: '/images/tiny-atk-pose.png'
        },
        'fighter-dodge': {
            x: 128, y: 512, width: 128, height: 128,
            source: '/images/tiny-dge-pose.png'
        },
        
        // UI Button sprites
        'button-attack': {
            x: 256, y: 512, width: 64, height: 64,
            source: '/images/button-atk-sprite.png'
        },
        'button-block': {
            x: 320, y: 512, width: 64, height: 64,
            source: '/images/button-blk-sprite.png'
        },
        'button-dodge': {
            x: 384, y: 512, width: 64, height: 64,
            source: '/images/button-dge-sprite.png'
        },
        'button-weapon': {
            x: 448, y: 512, width: 64, height: 64,
            source: '/images/button-weapon-sprite.png'
        },
        
        // Impact effects
        'impact-left': {
            x: 512, y: 512, width: 128, height: 128,
            source: '/images/Impact-Left.png'
        },
        'impact-right': {
            x: 640, y: 512, width: 128, height: 128,
            source: '/images/Impact-Right.png'
        },
        
        // Defend poses
        'defend-left': {
            x: 768, y: 512, width: 128, height: 128,
            source: '/images/Defend-Left.png'
        },
        'defend-right': {
            x: 896, y: 512, width: 128, height: 128,
            source: '/images/Defend-Right.png'
        },
        
        // UI elements
        'mana-bar': {
            x: 0, y: 640, width: 256, height: 32,
            source: '/images/mana bar.png'
        },
        'clock': {
            x: 256, y: 640, width: 64, height: 64,
            source: '/images/Clock.png'
        },
        'mana-pie-weapon': {
            x: 384, y: 640, width: 64, height: 64,
            source: '/images/ManaPie_Weapon-sprite.png'
        },
        
        // Health indicators
        'health-sheet': {
            x: 320, y: 640, width: 32, height: 32,
            source: '/images/Sword HP-small-single-sheet.png'
        },
        'health-blood-sheet': {
            x: 352, y: 640, width: 32, height: 32,
            source: '/images/Sword HP-blood-small-single-sheet.png'
        }
    },
    
    // Animation definitions
    animations: {
        'fighter-idle': {
            frames: ['fighter-attack'],
            frameRate: 1,
            repeat: -1
        },
        'fighter-attack': {
            frames: ['fighter-attack'],
            frameRate: 8,
            repeat: 0
        },
        'fighter-dodge': {
            frames: ['fighter-dodge'],
            frameRate: 8,
            repeat: 0
        },
        'impact-flash': {
            frames: ['impact-left', 'impact-right'],
            frameRate: 12,
            repeat: 0
        },
        'defend-block': {
            frames: ['defend-left', 'defend-right'],
            frameRate: 6,
            repeat: 0
        }
    },
    
    // UI layout configuration
    ui: {
        buttonSize: 64,
        buttonSpacing: 16,
        healthBarWidth: 200,
        healthBarHeight: 20,
        manaBarWidth: 150,
        manaBarHeight: 15
    },
    
    // Game layout configuration
    layout: {
        arenaWidth: 800,
        arenaHeight: 600,
        fighterSpacing: 300,
        groundLevel: 500
    }
};

// Export for use in game
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ATLAS_CONFIG;
} else {
    window.ATLAS_CONFIG = ATLAS_CONFIG;
}
