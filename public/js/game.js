/**
 * TinyBattleArenaPro - Main Game Class
 * 
 * Phaser MVP client with arena, fighters, and battle UI.
 * Uses atlas configuration for optimized sprite management.
 */

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.statusText = document.getElementById('status-text');
        
        // Game state
        this.gameState = {
            serverConfig: null,
            playerStance: 'neutral',
            playerTiming: 'ok',
            opponentStance: 'neutral',
            opponentTiming: 'ok',
            round: 1,
            playerHealth: 30,
            opponentHealth: 30,
            maxHealth: 30
        };
        
        // UI elements
        this.ui = {
            buttons: {},
            healthMeters: {},
            manaBar: null,
            clock: null,
            statusText: null,
            spriteLoaders: {} // New property for sprite loaders
        };
        
        // Initialize OrdinalSpriteLoader
        this.ordinalLoader = new OrdinalSpriteLoader(this);
    }

    preload() {
        console.log('Preloading game assets...');
        this.statusText.textContent = 'Loading game assets...';
        
        // Load individual sprites (we'll optimize with atlas later)
        this.load.image('background-blood', '/images/bloodrena.jpg');
        this.load.image('arena-blood', '/images/blood.jpg');
        this.load.video('background-video', '/images/TINY%20VALHOLLA.mp4');
        this.load.image('fighter-attack', '/images/tiny-atk-pose.png');
        this.load.image('fighter-dodge', '/images/tiny-dge-pose.png');
        this.load.image('button-attack', '/images/button-atk-sprite.png');
        this.load.image('button-block', '/images/button-blk-sprite.png');
        this.load.image('button-dodge', '/images/button-dge-sprite.png');
        this.load.image('button-weapon', '/images/button-weapon-sprite.png');
        this.load.image('impact-left', '/images/Impact-Left.png');
        this.load.image('impact-right', '/images/Impact-Right.png');
        this.load.image('defend-left', '/images/Defend-Left.png');
        this.load.image('defend-right', '/images/Defend-Right.png');
        this.load.image('mana-bar', '/images/mana%20bar.png');
        this.load.image('clock', '/images/Clock.png');
        this.load.image('mana-pie-weapon', '/images/ManaPie_Weapon-sprite.png');
        this.load.image('intro-photo', '/images/intro.png');
        
        // Load health sheet sprites
        this.load.image('health-sheet', '/images/Sword%20HP-small-single-sheet.png');
        this.load.image('health-blood-sheet', '/images/Sword%20HP-blood-small-single-sheet.png');
        
        // Note: Weapon sprites will be loaded dynamically when users enter inscription IDs
    }

    async create() {
        console.log('Creating game scene...');
        this.statusText.textContent = 'Setting up battle arena...';
        
        // Initialize OrdinalSpriteLoader with OOAPI
        try {
            await this.ordinalLoader.initialize();
            console.log('OrdinalSpriteLoader initialized successfully');
        } catch (error) {
            console.error('Failed to initialize OrdinalSpriteLoader:', error);
            this.statusText.textContent = 'Warning: Ordinal loading may not work properly';
        }
        
        // Fetch server configuration
        this.fetchServerConfig();
        
        // Create the new layout with black background and centered intro photo
        this.createNewLayout();
        
        // Update status
        this.statusText.textContent = 'Game loaded - Ready for battle!';
        
        console.log('Game scene created successfully');
    }

    createNewLayout() {
        // Set dark background
        this.add.rectangle(400, 300, 800, 600, 0x0A0A1A);
        
        // Create video card with border
        this.createVideoCard();
        
        // Add title at the top
        this.add.text(400, 30, 'TINY BATTLE ARENA', {
            fontSize: '24px',
            fill: '#FFD700',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Create three-panel layout
        this.createPlayerPanel('left', 150, 300); // PLAYER 1
        this.createArenaPanel(400, 300); // Center arena
        this.createPlayerPanel('right', 650, 300); // PLAYER 2
    }
    
    createVideoCard() {
        // Create a container for the video card
        const videoContainer = this.add.container(400, 300);
        
        // Add border rectangle (slightly larger than the video)
        const border = this.add.rectangle(0, 0, 400, 300, 0x8B4513);
        border.setStrokeStyle(4, 0xDAA520);
        
        // Add the video (slightly smaller than border)
        const videoBg = this.add.video(0, 0, 'background-video');
        videoBg.setScale(0.9); // Scale down slightly to show border
        videoBg.setLoop(true);
        videoBg.play();
        
        // Add to container
        videoContainer.add([border, videoBg]);
    }

    createPlayerPanel(side, x, y) {
        const isLeft = side === 'left';
        const playerLabel = isLeft ? 'PLAYER 1' : 'PLAYER 2';
        
        // Panel background
        const panelBg = this.add.rectangle(x, y, 200, 400, 0x1A1A2A);
        panelBg.setStrokeStyle(2, 0x8B4513);
        
        // Player label
        this.add.text(x, y - 180, playerLabel, {
            fontSize: '16px',
            fill: '#FFD700',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Create sprite loader
        this.createSpriteLoader(side, x, y - 100);
    }

    createArenaPanel(x, y) {
        // Arena background (blood.jpg)
        const arenaBg = this.add.image(x, y, 'arena-blood');
        arenaBg.setScale(0.6);
        
        // Arena border (circular)
        const arenaBorder = this.add.circle(x, y, 120, 0x8B4513);
        arenaBorder.setStrokeStyle(3, 0xFFD700);
        
        // Central message box
        const messageBox = this.add.rectangle(x, y, 200, 80, 0x1A1A2A);
        messageBox.setStrokeStyle(2, 0xFFD700);
        
        // Main message
        this.add.text(x, y - 15, 'VIKINGS READY!', {
            fontSize: '16px',
            fill: '#FFD700',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Sub-message
        this.add.text(x, y + 5, 'BOTH WARRIORS ARE\nPREPARED FOR BATTLE', {
            fontSize: '10px',
            fill: '#fff',
            fontFamily: 'Arial',
            align: 'center'
        }).setOrigin(0.5);
        
        // Start Battle button
        const startButton = this.add.rectangle(x, y + 35, 120, 25, 0x0066CC);
        startButton.setStrokeStyle(1, 0xFFD700);
        startButton.setInteractive()
            .on('pointerdown', () => {
                console.log('Starting battle...');
                this.startBattle();
            })
            .on('pointerover', () => startButton.setTint(0x666666))
            .on('pointerout', () => startButton.clearTint());
        
        this.add.text(x, y + 35, 'START BATTLE!', {
            fontSize: '12px',
            fill: '#fff',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);
    }

    createSpriteLoader(side, x, y) {
        // Background for sprite loader
        const loaderBg = this.add.rectangle(x, y, 160, 120, 0x1A1A1A);
        loaderBg.setStrokeStyle(3, 0x8B4513);
        
        // Inner border
        const innerBorder = this.add.rectangle(x, y, 150, 110, 0x2A2A2A);
        innerBorder.setStrokeStyle(1, 0x666666);
        
        // Viking sprite input section
        this.add.text(x, y - 45, 'VIKING SPRITE', {
            fontSize: '10px',
            fill: '#FFD700',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Input field background
        const inputBg = this.add.rectangle(x, y - 25, 120, 20, 0x000000);
        inputBg.setStrokeStyle(1, 0x666666);
        
        // Input text (placeholder)
        const inputText = this.add.text(x, y - 25, 'INSCRIPTION ID', {
            fontSize: '8px',
            fill: '#666',
            fontFamily: 'Arial'
        }).setOrigin(0.5);
        
        // Load button
        const loadButton = this.add.rectangle(x, y - 5, 80, 15, 0x0066CC);
        loadButton.setStrokeStyle(1, 0xFFD700);
        loadButton.setInteractive()
            .on('pointerdown', () => {
                console.log(`Loading Viking sprite for ${side} side`);
                this.loadOrdinalSprite(side, inputText.text, 'viking');
            })
            .on('pointerover', () => loadButton.setTint(0x666666))
            .on('pointerout', () => loadButton.clearTint());
        
        this.add.text(x, y - 5, 'LOAD VIKING', {
            fontSize: '8px',
            fill: '#fff',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Viking preview placeholder
        const vikingPreviewPlaceholder = this.add.text(x, y + 15, 'NO VIKING\nLOADED', {
            fontSize: '8px',
            fill: '#666',
            fontFamily: 'Arial',
            align: 'center'
        }).setOrigin(0.5);
        
        // WEAPONS section
        this.add.text(x, y + 40, 'WEAPONS', {
            fontSize: '10px',
            fill: '#FFD700',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Create weapon slots
        this.createWeaponSlots(side, x, y + 60);
        
        // Store references for later use
        this.ui.spriteLoaders[side] = {
            inputText: inputText,
            vikingPreviewPlaceholder: vikingPreviewPlaceholder,
            weaponSlots: {}
        };
    }

    createWeaponSlots(side, x, y) {
        const slots = [];
        
        if (typeof TINY_TOOLS_TRAITS === 'undefined') {
            console.warn('TINY_TOOLS_TRAITS not loaded yet, creating empty weapon slots');
            // Create empty slots
            for (let i = 0; i < 4; i++) {
                const slotY = y + (i * 50);
                const slotBg = this.add.rectangle(x, slotY, 160, 40, 0x1A1A1A);
                slotBg.setStrokeStyle(1, 0x8B4513);
                
                const emptyText = this.add.text(x, slotY, 'EMPTY SLOT', {
                    fontSize: '8px',
                    fill: '#666',
                    fontFamily: 'Arial'
                }).setOrigin(0.5);
                
                slots.push(slotBg, emptyText);
            }
            return slots;
        }
        
        const weapons = Object.keys(TINY_TOOLS_TRAITS).filter(key => 
            TINY_TOOLS_TRAITS[key].type === 'weapon'
        );
        
        weapons.forEach((weapon, index) => {
            if (index >= 4) return; // Limit to 4 weapons
            
            const weaponData = TINY_TOOLS_TRAITS[weapon];
            const slotY = y + (index * 50);
            
            // Weapon slot background
            const slotBg = this.add.rectangle(x, slotY, 160, 40, 0x1A1A1A);
            slotBg.setStrokeStyle(1, 0x8B4513);
            
            // Weapon name (color-coded by rarity)
            const rarityColor = RARITY_COLORS[weaponData.rarity] || '#fff';
            this.add.text(x - 60, slotY - 10, weaponData.name, {
                fontSize: '8px',
                fill: rarityColor,
                fontFamily: 'Arial',
                fontStyle: 'bold'
            }).setOrigin(0.5);
            
            // Weapon stats
            this.add.text(x - 60, slotY + 5, `DMG: ${weaponData.damage} | SPD: ${weaponData.speed}`, {
                fontSize: '6px',
                fill: '#ccc',
                fontFamily: 'Arial'
            }).setOrigin(0.5);
            
            // Weapon traits
            const traitsText = weaponData.traits.join(', ');
            this.add.text(x - 60, slotY + 15, traitsText, {
                fontSize: '6px',
                fill: '#999',
                fontFamily: 'Arial'
            }).setOrigin(0.5);
            
            // Inscription ID input
            const weaponInputBg = this.add.rectangle(x + 30, slotY - 5, 80, 15, 0x000000);
            weaponInputBg.setStrokeStyle(1, 0x666666);
            
            const weaponInputText = this.add.text(x + 30, slotY - 5, 'ID', {
                fontSize: '6px',
                fill: '#666',
                fontFamily: 'Arial'
            }).setOrigin(0.5);
            
            // Load weapon button
            const weaponLoadButton = this.add.rectangle(x + 30, slotY + 10, 60, 12, 0x0066CC);
            weaponLoadButton.setStrokeStyle(1, 0xFFD700);
            weaponLoadButton.setInteractive()
                .on('pointerdown', () => {
                    console.log(`Loading weapon ${weapon} for ${side} side`);
                    this.loadOrdinalSprite(side, weaponInputText.text, 'weapon', weapon);
                })
                .on('pointerover', () => weaponLoadButton.setTint(0x666666))
                .on('pointerout', () => weaponLoadButton.clearTint());
            
            this.add.text(x + 30, slotY + 10, 'LOAD', {
                fontSize: '6px',
                fill: '#fff',
                fontFamily: 'Arial',
                fontStyle: 'bold'
            }).setOrigin(0.5);
            
            // Store weapon slot reference
            this.ui.spriteLoaders[side].weaponSlots[weapon] = {
                inputText: weaponInputText,
                loadButton: weaponLoadButton
            };
        });
    }

    async loadOrdinalSprite(side, inscriptionId, type, weaponName = null) {
        console.log(`Loading Ordinal sprite for ${side} side, type: ${type}, ID: ${inscriptionId}`);
        
        const loader = this.ui.spriteLoaders[side];
        if (!loader) return;
        
        if (type === 'viking') {
            loader.vikingPreviewPlaceholder.setText('Loading...');
            
            try {
                // Use the OrdinalSpriteLoader to load the Viking sprite
                const spriteData = await this.ordinalLoader.loadSpriteById(inscriptionId, `${side}-viking`);
                
                // Update the UI
                loader.vikingPreviewPlaceholder.setText('VIKING\nLOADED');
                
                // Create a preview sprite in the preview area
                const previewSprite = await this.ordinalLoader.createAnimatedSprite(
                    spriteData, 
                    0, -60, 
                    { frameRate: 6, repeat: -1 }
                );
                
                if (previewSprite) {
                    // Scale and position the preview sprite
                    previewSprite.setScale(0.3);
                    previewSprite.setPosition(0, -60);
                }
                
                // Store the current Viking sprite
                loader.currentViking = previewSprite;
                
            } catch (error) {
                console.error('Error loading Viking sprite:', error);
                loader.vikingPreviewPlaceholder.setText('ERROR\nLOADING');
            }
        } else if (type === 'weapon' && weaponName) {
            const weaponSlot = loader.weaponSlots[weaponName];
            if (!weaponSlot) return;
            
            weaponSlot.inputText.setText('Loading...');
            
            try {
                // Use the OrdinalSpriteLoader to load the weapon sprite
                const spriteData = await this.ordinalLoader.loadSpriteById(inscriptionId, `${side}-${weaponName}`);
                
                // Update the UI
                weaponSlot.inputText.setText('Loaded!');
                
                // Store the weapon sprite
                if (!loader.currentWeapons) {
                    loader.currentWeapons = {};
                }
                loader.currentWeapons[weaponName] = spriteData;
                
            } catch (error) {
                console.error('Error loading weapon sprite:', error);
                weaponSlot.inputText.setText('Error');
            }
        }
    }

    createBackground() {
        // Add blood background
        this.add.image(400, 300, 'background-blood').setScale(1.5);
        
        // Add arena floor
        this.add.rectangle(400, 550, 800, 100, 0x8B4513).setAlpha(0.7);
    }

    createFighters() {
        const config = ATLAS_CONFIG.layout;
        
        // Player fighter (left side)
        this.playerFighter = this.add.sprite(200, config.groundLevel, 'fighter-attack');
        this.playerFighter.setScale(0.8);
        this.playerFighter.setFlipX(false);
        
        // Opponent fighter (right side)
        this.opponentFighter = this.add.sprite(600, config.groundLevel, 'fighter-attack');
        this.opponentFighter.setScale(0.8);
        this.opponentFighter.setFlipX(true);
        
        // Add fighter names
        this.add.text(200, config.groundLevel - 80, 'Viking A', {
            fontSize: '16px',
            fill: '#fff',
            fontFamily: 'Arial'
        }).setOrigin(0.5);
        
        this.add.text(600, config.groundLevel - 80, 'Viking B', {
            fontSize: '16px',
            fill: '#fff',
            fontFamily: 'Arial'
        }).setOrigin(0.5);
    }

    createUI() {
        const config = ATLAS_CONFIG.ui;
        
        // Create stance buttons
        const buttonConfigs = [
            { key: 'block', x: config.buttonBlock.x, y: config.buttonBlock.y, texture: 'button-block' },
            { key: 'dodge', x: config.buttonDodge.x, y: config.buttonDodge.y, texture: 'button-dodge' },
            { key: 'attack', x: config.buttonAttack.x, y: config.buttonAttack.y, texture: 'button-attack' }
        ];
        
        buttonConfigs.forEach(config => {
            const button = this.add.sprite(config.x, config.y, config.texture);
            button.setScale(0.8);
            button.setInteractive();
            
            button.on('pointerdown', () => {
                console.log(`${config.key} button pressed`);
                this.handleStanceSelection(config.key);
            });
            
            button.on('pointerover', () => {
                button.setTint(0xcccccc);
            });
            
            button.on('pointerout', () => {
                button.clearTint();
            });
            
            this.ui.buttons[config.key] = button;
        });
        
        // Create health meters
        this.createHealthMeters();
        
        // Create mana bar
        this.createManaBar();
        
        // Create clock
        this.createClock();
    }

    createHealthMeters() {
        const config = ATLAS_CONFIG.ui;
        
        // Player health meter (left)
        this.ui.healthMeters.player = this.add.sprite(
            config.healthPlayer.x, 
            config.healthPlayer.y, 
            'health-sheet'
        );
        this.ui.healthMeters.player.setScale(0.8);
        
        // Opponent health meter (right)
        this.ui.healthMeters.opponent = this.add.sprite(
            config.healthOpponent.x, 
            config.healthOpponent.y, 
            'health-blood-sheet'
        );
        this.ui.healthMeters.opponent.setScale(0.8);
        this.ui.healthMeters.opponent.setFlipX(true);
    }

    createManaBar() {
        const config = ATLAS_CONFIG.ui;
        
        this.ui.manaBar = this.add.sprite(
            config.manaBar.x, 
            config.manaBar.y, 
            'mana-bar'
        );
        this.ui.manaBar.setScale(0.8);
    }

    createClock() {
        const config = ATLAS_CONFIG.ui;
        
        this.ui.clock = this.add.sprite(
            config.clock.x, 
            config.clock.y, 
            'clock'
        );
        this.ui.clock.setScale(0.8);
    }

    handleStanceSelection(stance) {
        console.log(`Stance selected: ${stance}`);
        this.gameState.playerStance = stance;
        
        // Update button visuals
        Object.keys(this.ui.buttons).forEach(key => {
            const button = this.ui.buttons[key];
            if (key === stance) {
                button.setTint(0x00ff00); // Green for selected
            } else {
                button.clearTint();
            }
        });
    }

    fetchServerConfig() {
        fetch('/config')
            .then(response => response.json())
            .then(data => {
                console.log('Server config:', data);
                this.gameState.serverConfig = data;
            })
            .catch(error => {
                console.error('Failed to fetch server config:', error);
            });
    }

    update() {
        // Game update loop
    }

    startBattle() {
        console.log('Starting battle...');
        
        // Clear current layout
        this.children.removeAll();
        
        // Create battle arena
        this.createBackground();
        this.createFighters();
        this.createUI();
        
        // Update status
        this.statusText.textContent = 'Battle started! Choose your stance...';
    }
}

class Game {
    constructor() {
        this.config = {
            type: Phaser.AUTO,
            parent: 'game-canvas',
            width: 800,
            height: 600,
            backgroundColor: '#2F4F2F',
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
                    debug: false
                }
            },
            scene: GameScene
        };

        this.game = new Phaser.Game(this.config);
    }
}
