import Phaser from 'phaser';

/**
 * TinyBattleArenaPro - Main Game Scene
 * - Center video "card" + arena
 * - Two Ordinal loaders (left/right) as DOM overlays on the game page
 * - Spawn viking/weapon assets into the scene via OrdinalSpriteLoader
 */

export class GameScene extends Phaser.Scene {
  private statusText: HTMLElement | null;

  private playerFighter!: Phaser.GameObjects.Sprite;
  private opponentFighter!: Phaser.GameObjects.Sprite;

  private gameState = {
    serverConfig: null as any,
    playerStance: 'neutral' as string,
    playerTiming: 'ok' as string,
    opponentStance: 'neutral' as string,
    opponentTiming: 'ok' as string,
    round: 1,
    playerHealth: 30,
    opponentHealth: 30,
    maxHealth: 30,
    // Track loaded vikings
    loadedVikings: {
      left: null as { sprite: Phaser.GameObjects.Sprite; data: any } | null,
      right: null as { sprite: Phaser.GameObjects.Sprite; data: any } | null
    },
    // Game phase tracking
    phase: 'loading' as 'loading' | 'ready' | 'battle' | 'results'
  };
        
  private ui: {
    buttons: Record<string, Phaser.GameObjects.Sprite>;
    healthMeters: Record<string, Phaser.GameObjects.Sprite>;
    manaBar: Phaser.GameObjects.Sprite | null;
    clock: Phaser.GameObjects.Sprite | null;
  } = {
            buttons: {},
            healthMeters: {},
            manaBar: null,
    clock: null
  };

  private ordinalSpriteLoader: any; // provided by ./OrdinalSpriteLoader at runtime

  // DOM overlay loaders
  private domLoaders: { left?: HTMLDivElement; right?: HTMLDivElement } = {};
  private destroyDomLoaders: () => void = () => {};

  constructor() {
    super({ key: 'GameScene' });
    this.statusText = document.getElementById('status-text');
    }

    preload() {
    if (this.statusText) this.statusText.textContent = 'Loading game assets...';
        
        this.load.image('background-blood', '/images/bloodrena.jpg');
        this.load.image('arena-blood', '/images/blood.jpg');
    this.load.video('background-video', '/images/TINY%20VALHOLLA.mp4');

        this.load.image('fighter-attack', '/images/tiny-atk-pose.png');
        this.load.image('fighter-dodge', '/images/tiny-dge-pose.png');

        this.load.image('button-attack', '/images/button-atk-sprite.png');
        this.load.image('button-block', '/images/button-blk-sprite.png');
        this.load.image('button-dodge', '/images/button-dge-sprite.png');

        this.load.image('mana-bar', '/images/mana%20bar.png');
        this.load.image('clock', '/images/Clock.png');
        
        this.load.image('health-sheet', '/images/Sword%20HP-small-single-sheet.png');
        this.load.image('health-blood-sheet', '/images/Sword%20HP-blood-small-single-sheet.png');
    }

    async create() {
    if (this.statusText) this.statusText.textContent = 'Setting up battle arena...';
        
    // Init Ordinal loader
        try {
            const { OrdinalSpriteLoader } = await import('./OrdinalSpriteLoader');
            this.ordinalSpriteLoader = new OrdinalSpriteLoader(this);
            await this.ordinalSpriteLoader.initialize();
    } catch (err) {
      console.error('Ordinal init error', err);
      if (this.statusText) this.statusText.textContent = 'Warning: Ordinal loading may not work';
    }

        this.fetchServerConfig();
    this.createLayout();

    // mount DOM side-loaders (one per side)
    this.mountDomLoaders();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroyDomLoaders());
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.destroyDomLoaders());

    if (this.statusText) this.statusText.textContent = 'Game loaded - Ready for battle!';
  }

  // -------- Layout --------
  private createLayout() {
    this.add.rectangle(400, 300, 800, 600, 0x0a0a1a); // dark backdrop
        this.createVideoCard();
    this.createArenaPanel(400, 300);
  }

  private createVideoCard() {
    const group = this.add.container(400, 300);
    const border = this.add.rectangle(0, 0, 400, 300, 0x8b4513);
    border.setStrokeStyle(4, 0xdaa520);

    const video = this.add.video(0, 0, 'background-video');
    video.setScale(0.9).setMute(true).setLoop(true).play(true);

    group.add([border, video]);
  }

  private createArenaPanel(x: number, y: number) {
    const bg = this.add.image(x, y, 'arena-blood').setScale(0.6);

    const ring = this.add.circle(x, y, 120, 0x8b4513);
    ring.setStrokeStyle(3, 0xffd700);

    const box = this.add.rectangle(x, y, 200, 80, 0x1a1a2a);
    box.setStrokeStyle(2, 0xffd700);

        this.add.text(x, y - 15, 'VIKINGS READY!', {
      fontSize: '16px', color: '#FFD700', fontFamily: 'Arial', fontStyle: 'bold'
        }).setOrigin(0.5);
        
        const statusText = this.add.text(x, y + 5, 'LOAD VIKINGS TO BEGIN', {
      fontSize: '10px', color: '#fff', fontFamily: 'Arial', align: 'center'
        }).setOrigin(0.5);
        
        // Store reference for updates
        (this as any).battleStatusText = statusText;
        
    const start = this.add.rectangle(x, y + 35, 120, 25, 0x666666).setInteractive();
    start.setStrokeStyle(1, 0x999999)
      .on('pointerdown', () => this.attemptStartBattle())
      .on('pointerover', () => {
        if (this.canStartBattle()) (start as any).setTint(0x888888);
      })
      .on('pointerout', () => (start as any).clearTint());
        
        const startText = this.add.text(x, y + 35, 'START BATTLE!', {
      fontSize: '12px', color: '#999', fontFamily: 'Arial', fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Store references for updates
        (this as any).startButton = start;
        (this as any).startButtonText = startText;
    }

  // -------- DOM side loaders --------
  private getGameContainerEl(): HTMLElement | null {
    return document.querySelector('.game-container') as HTMLElement | null;
  }

  private buildLoader(side: 'left' | 'right'): HTMLDivElement {
    const root = document.createElement('div');
    root.className = `ordinal-loader ${side}`;
    
    // Use the real inscription ID provided by the user
    const realInscriptionId = '37dc8be76b30e1142b829f2fcbaf3a45942f0aec71963d504901236bf1f86f07i21';
    
    root.innerHTML = `
      <div class="ol-title">${side === 'left' ? 'PLAYER 1' : 'PLAYER 2'}</div>
      <label class="ol-label">Inscription ID</label>
      <input class="ol-input" type="text" value="${realInscriptionId}" />
      <button class="ol-btn ol-btn-primary">Load Viking</button>
      <button class="ol-btn ol-btn-secondary" style="margin-top: 5px;">Test Load</button>
      <div class="ol-status" aria-live="polite">Ready to load inscription</div>
    `;

    const inputViking = root.querySelector<HTMLInputElement>('.ol-input')!;
    const btnViking = root.querySelector<HTMLButtonElement>('.ol-btn-primary')!;
    const btnTest = root.querySelector<HTMLButtonElement>('.ol-btn-secondary')!;
    const statusEl = root.querySelector<HTMLDivElement>('.ol-status')!;

    btnViking.addEventListener('click', async () => {
      const id = inputViking.value.trim();
      if (!id) return (statusEl.textContent = 'Enter an inscription ID');
      statusEl.textContent = 'Loading viking...';
      try { 
        await this.spawnViking(side, id); 
        statusEl.textContent = 'Viking loaded!'; 
      }
      catch (e) { 
        console.error(e); 
        statusEl.textContent = `Failed: ${e instanceof Error ? e.message : 'Unknown error'}`; 
      }
    });

    btnTest.addEventListener('click', async () => {
      const id = inputViking.value.trim();
      if (!id) return (statusEl.textContent = 'Enter an inscription ID');
      
      statusEl.textContent = 'Testing inscription...';
      try {
        if (!this.ordinalSpriteLoader) throw new Error('Ordinal loader not initialized');
        
        // Validate inscription ID first
        if (!this.ordinalSpriteLoader.isValidInscriptionId(id)) {
          throw new Error('Invalid inscription ID format');
        }
        
        // Test loading without spawning
        const data = await this.ordinalSpriteLoader.loadSpriteById(id, 'test-sprite');
        statusEl.textContent = `Test OK! Found sprite data (${data.dataUrl?.length || 0} bytes)`;
        
        console.log('Test sprite data:', {
          inscriptionId: data.inscriptionId,
          key: data.key,
          hasDataUrl: !!data.dataUrl,
          meta: data.meta
        });
        
      } catch (e) {
        console.error('Test failed:', e);
        statusEl.textContent = `Test failed: ${e instanceof Error ? e.message : 'Unknown error'}`;
      }
    });

    return root;
    }

  private mountDomLoaders() {
    const container = this.getGameContainerEl();
    if (!container) return;
    const left = this.buildLoader('left');
    const right = this.buildLoader('right');

    // Position loaders at the very top of the page, out of battle area
    left.style.position = 'fixed';
    left.style.left = '20px';
    left.style.top = '20px';
    left.style.zIndex = '1000';

    right.style.position = 'fixed';
    right.style.right = '20px';
    right.style.top = '20px';
    right.style.zIndex = '1000';

    // Add to document body instead of game container
    document.body.appendChild(left);
    document.body.appendChild(right);
    this.domLoaders.left = left;
    this.domLoaders.right = right;

    this.destroyDomLoaders = () => {
      left.remove(); right.remove();
      this.domLoaders = {};
    }
    }

  // -------- Spawners --------
  private async spawnViking(side: 'left' | 'right', inscriptionId: string) {
    if (!this.ordinalSpriteLoader) throw new Error('Ordinal loader not initialized');
    
    // Clear existing viking on this side
    if (this.gameState.loadedVikings[side]) {
      this.gameState.loadedVikings[side]!.sprite.destroy();
    }
    
    const data = await this.ordinalSpriteLoader.loadSpriteById(inscriptionId, `${side}-viking`);

    // Position vikings in the loading area (not battle positions yet)
    const x = side === 'left' ? 150 : 650;
    const y = 400;

    const sprite = await this.ordinalSpriteLoader.createAnimatedSprite(data, 0, 0, {
      frameRate: 6, repeat: -1
    });

    if (sprite) {
      // Scale smaller in loading area, position correctly
      sprite.setScale(0.6).setPosition(x, y).setFlipX(side === 'right');
      
      // Store the loaded viking
      this.gameState.loadedVikings[side] = { sprite, data };
      
      // Update UI state
      this.updateGamePhase();
    }
  }

  private async spawnWeapon(side: 'left' | 'right', inscriptionId: string) {
    if (!this.ordinalSpriteLoader) throw new Error('Ordinal loader not initialized');
    const data = await this.ordinalSpriteLoader.loadSpriteById(inscriptionId, `${side}-weapon`);

    const x = side === 'left' ? 260 : 540;
    const y = 420;

    const sprite = await this.ordinalSpriteLoader.createAnimatedSprite(data, x - 400, y - 300, {
      frameRate: 8, repeat: -1
    });

    if (sprite) sprite.setScale(0.6).setPosition(x, y);
  }

  // -------- Battle screen --------
  private createBackground() {
        this.add.image(400, 300, 'background-blood').setScale(1.5);
    this.add.rectangle(400, 550, 800, 100, 0x8b4513).setAlpha(0.7);
  }

  private createFighters() {
    this.playerFighter = this.add.sprite(200, 450, 'fighter-attack').setScale(0.8);
    this.opponentFighter = this.add.sprite(600, 450, 'fighter-attack').setScale(0.8).setFlipX(true);
    this.add.text(200, 370, 'Viking A', { fontSize: '16px', color: '#fff', fontFamily: 'Arial' }).setOrigin(0.5);
    this.add.text(600, 370, 'Viking B', { fontSize: '16px', color: '#fff', fontFamily: 'Arial' }).setOrigin(0.5);
  }

  private createUI() {
    // Battle action buttons - centered at bottom
    const cfg = [
      { key: 'block', x: 300, y: 520, tex: 'button-block' },
      { key: 'dodge', x: 400, y: 520, tex: 'button-dodge' },
      { key: 'attack', x: 500, y: 520, tex: 'button-attack' }
    ];

    cfg.forEach(({ key, x, y, tex }) => {
      const b = this.add.sprite(x, y, tex).setScale(0.9).setInteractive();
      b.on('pointerdown', () => this.handleStanceSelection(key));
      b.on('pointerover', () => b.setTint(0xcccccc));
      b.on('pointerout', () => b.clearTint());
      this.ui.buttons[key] = b;
    });

    // Add button labels
    this.add.text(300, 550, 'BLOCK', { fontSize: '12px', color: '#fff', fontFamily: 'Arial', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(400, 550, 'DODGE', { fontSize: '12px', color: '#fff', fontFamily: 'Arial', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(500, 550, 'ATTACK', { fontSize: '12px', color: '#fff', fontFamily: 'Arial', fontStyle: 'bold' }).setOrigin(0.5);

    // Health meters positioned better
    this.ui.healthMeters.player = this.add.sprite(200, 80, 'health-sheet').setScale(0.6);
    this.ui.healthMeters.opponent = this.add.sprite(600, 80, 'health-blood-sheet').setScale(0.6).setFlipX(true);
    
    // Mana bar and clock repositioned
    this.ui.manaBar = this.add.sprite(400, 480, 'mana-bar').setScale(0.7);
    this.ui.clock = this.add.sprite(400, 30, 'clock').setScale(0.6);
    
    // Round counter
    this.add.text(400, 60, `ROUND ${this.gameState.round}`, {
      fontSize: '16px',
      color: '#FFD700',
      fontFamily: 'Arial',
      fontStyle: 'bold'
    }).setOrigin(0.5);
  }

  private handleStanceSelection(stance: string) {
    this.gameState.playerStance = stance;
    Object.keys(this.ui.buttons).forEach(k => {
      const b = this.ui.buttons[k];
      if (k === stance) b.setTint(0x00ff00); else b.clearTint();
    });
    
    // Auto-proceed to combat resolution after player selects stance
    this.time.delayedCall(500, () => {
      this.resolveCombatRound();
    });
  }
  
  private async resolveCombatRound() {
    if (this.gameState.phase !== 'battle') return;
    
    // Simulate opponent AI choosing stance
    const opponentStances = ['attack', 'block', 'dodge'];
    this.gameState.opponentStance = opponentStances[Math.floor(Math.random() * opponentStances.length)];
    
    // Simulate timing grades
    const timingGrades = ['ok', 'good', 'perfect'];
    this.gameState.playerTiming = timingGrades[Math.floor(Math.random() * timingGrades.length)];
    this.gameState.opponentTiming = timingGrades[Math.floor(Math.random() * timingGrades.length)];
    
    console.log('Combat Round:', {
      round: this.gameState.round,
      player: { stance: this.gameState.playerStance, timing: this.gameState.playerTiming },
      opponent: { stance: this.gameState.opponentStance, timing: this.gameState.opponentTiming }
    });
    
    // Send battle resolution to backend
    try {
      const battleRequest = {
        unitA: {
          id: 'player1',
          name: 'Player 1 Viking',
          health: this.gameState.playerHealth,
          maxHealth: this.gameState.maxHealth,
          attack: 10,
          defense: 8,
          speed: 7,
          ordinalId: this.gameState.loadedVikings.left?.data.inscriptionId || 'default'
        },
        unitB: {
          id: 'player2', 
          name: 'Player 2 Viking',
          health: this.gameState.opponentHealth,
          maxHealth: this.gameState.maxHealth,
          attack: 10,
          defense: 8,
          speed: 7,
          ordinalId: this.gameState.loadedVikings.right?.data.inscriptionId || 'default'
        },
        rounds: [{
          unitAStance: this.mapStanceToEngine(this.gameState.playerStance),
          unitBStance: this.mapStanceToEngine(this.gameState.opponentStance),
          unitATiming: this.mapTimingToEngine(this.gameState.playerTiming),
          unitBTiming: this.mapTimingToEngine(this.gameState.opponentTiming)
        }]
      };
      
      const response = await fetch('http://localhost:3001/battle/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(battleRequest)
      });
      
      const result = await response.json();
      this.processBattleResult(result);
      
    } catch (error) {
      console.error('Battle resolution failed:', error);
      // Fallback to local resolution
      this.simulateBattleRound();
    }
  }
  
  private mapStanceToEngine(stance: string): 'aggressive' | 'feint' | 'defense' {
    switch (stance) {
      case 'attack': return 'aggressive';
      case 'dodge': return 'feint';
      case 'block': return 'defense';
      default: return 'aggressive';
    }
  }
  
  private mapTimingToEngine(timing: string): 'miss' | 'ok' | 'good' | 'perfect' {
    return timing as 'miss' | 'ok' | 'good' | 'perfect';
  }
  
  private processBattleResult(result: any) {
    console.log('Battle result:', result);
    
    if (result.success && result.result) {
      const battleResult = result.result;
      
      // Update health based on battle result
      if (battleResult.log && battleResult.log.length > 0) {
        const lastRound = battleResult.log[battleResult.log.length - 1];
        this.gameState.playerHealth = lastRound.unitA_hp;
        this.gameState.opponentHealth = lastRound.unitB_hp;
      }
      
      // Update UI
      this.updateHealthMeters();
      
      // Check for battle end
      if (battleResult.isComplete) {
        this.endBattle(battleResult.winner);
      } else {
        // Prepare for next round
        this.gameState.round++;
        this.prepareNextRound();
      }
    } else {
      console.error('Invalid battle result:', result);
      this.simulateBattleRound();
    }
  }
  
  private simulateBattleRound() {
    // Simple damage calculation fallback
    let playerDamage = 0;
    let opponentDamage = 0;
    
    // Basic stance effectiveness
    if (this.gameState.playerStance === 'attack' && this.gameState.opponentStance !== 'block') {
      opponentDamage = Math.floor(Math.random() * 8) + 3;
    }
    if (this.gameState.opponentStance === 'attack' && this.gameState.playerStance !== 'block') {
      playerDamage = Math.floor(Math.random() * 8) + 3;
    }
    
    this.gameState.playerHealth = Math.max(0, this.gameState.playerHealth - playerDamage);
    this.gameState.opponentHealth = Math.max(0, this.gameState.opponentHealth - opponentDamage);
    
    this.updateHealthMeters();
    
    if (this.gameState.playerHealth <= 0 || this.gameState.opponentHealth <= 0) {
      const winner = this.gameState.playerHealth > 0 ? 'player' : 'opponent';
      this.endBattle({ name: winner === 'player' ? 'Player 1' : 'Player 2' });
    } else {
      this.gameState.round++;
      this.prepareNextRound();
    }
  }
  
  private updateHealthMeters() {
    // Update health bar displays (simplified)
    console.log(`Health - Player: ${this.gameState.playerHealth}/${this.gameState.maxHealth}, Opponent: ${this.gameState.opponentHealth}/${this.gameState.maxHealth}`);
  }
  
  private prepareNextRound() {
    // Clear button selections
    Object.keys(this.ui.buttons).forEach(k => {
      this.ui.buttons[k].clearTint();
    });
    
    // Update status
    if (this.statusText) {
      this.statusText.textContent = `Round ${this.gameState.round} - Choose your stance...`;
    }
  }
  
  private endBattle(winner: any) {
    this.gameState.phase = 'results';
    
    // Show victory screen
    const victoryText = this.add.text(400, 200, `${winner?.name || 'Unknown'} WINS!`, {
      fontSize: '32px',
      color: '#FFD700',
      fontFamily: 'Arial',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    // Add restart button
    const restartBtn = this.add.rectangle(400, 300, 150, 40, 0x0066cc)
      .setInteractive()
      .setStrokeStyle(2, 0xffd700);
      
    const restartText = this.add.text(400, 300, 'NEW BATTLE', {
      fontSize: '16px',
      color: '#fff',
      fontFamily: 'Arial',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    restartBtn.on('pointerdown', () => {
      this.restartGame();
    });
    
    if (this.statusText) {
      this.statusText.textContent = `Battle complete! ${winner?.name || 'Someone'} wins!`;
    }
  }
  
  private restartGame() {
    // Reset game state
    this.gameState.phase = 'loading';
    this.gameState.round = 1;
    this.gameState.playerHealth = this.gameState.maxHealth;
    this.gameState.opponentHealth = this.gameState.maxHealth;
    this.gameState.playerStance = 'neutral';
    this.gameState.opponentStance = 'neutral';
    
    // Show the ordinal loaders again
    this.showDomLoaders();
    
    // Clear scene and recreate
    this.children.removeAll();
    this.createLayout();
    
    // Reset UI state
    this.updateGamePhase();
    
    if (this.statusText) {
      this.statusText.textContent = 'Game restarted - Ready for new battle!';
    }
  }

  private fetchServerConfig() {
        fetch('/config')
      .then(r => r.json())
      .then(cfg => this.gameState.serverConfig = cfg)
      .catch(err => console.error('config', err));
    }

    // -------- Battle Flow --------
    private canStartBattle(): boolean {
      return this.gameState.loadedVikings.left !== null && this.gameState.loadedVikings.right !== null;
    }
    
    private updateGamePhase() {
      const leftLoaded = this.gameState.loadedVikings.left !== null;
      const rightLoaded = this.gameState.loadedVikings.right !== null;
      
      if (leftLoaded && rightLoaded) {
        this.gameState.phase = 'ready';
        this.updateBattleUI('WARRIORS READY - START BATTLE!', true);
      } else if (leftLoaded || rightLoaded) {
        const loadedSide = leftLoaded ? 'Player 1' : 'Player 2';
        this.updateBattleUI(`${loadedSide} ready - Load other warrior`, false);
      } else {
        this.updateBattleUI('LOAD VIKINGS TO BEGIN', false);
      }
    }
    
    private updateBattleUI(statusText: string, canStart: boolean) {
      // Update status text
      if ((this as any).battleStatusText) {
        (this as any).battleStatusText.setText(statusText);
        (this as any).battleStatusText.setColor(canStart ? '#00FF00' : '#fff');
      }
      
      // Update start button
      if ((this as any).startButton && (this as any).startButtonText) {
        const button = (this as any).startButton;
        const text = (this as any).startButtonText;
        
        if (canStart) {
          button.setFillStyle(0x0066cc);
          button.setStrokeStyle(1, 0xffd700);
          text.setColor('#fff');
        } else {
          button.setFillStyle(0x666666);
          button.setStrokeStyle(1, 0x999999);
          text.setColor('#999');
        }
      }
    }
    
    private attemptStartBattle() {
      if (this.canStartBattle()) {
        this.startBattle();
      } else {
        // Show message about what's needed
        const leftLoaded = this.gameState.loadedVikings.left !== null;
        const rightLoaded = this.gameState.loadedVikings.right !== null;
        
        let message = '';
        if (!leftLoaded && !rightLoaded) {
          message = 'Load both vikings first!';
        } else if (!leftLoaded) {
          message = 'Load Player 1 viking!';
        } else if (!rightLoaded) {
          message = 'Load Player 2 viking!';
        }
        
        if (this.statusText) {
          const originalText = this.statusText.textContent;
          this.statusText.textContent = message;
          setTimeout(() => {
            if (this.statusText) this.statusText.textContent = originalText;
          }, 2000);
        }
      }
    }

    startBattle() {
        if (!this.canStartBattle()) {
          console.warn('Cannot start battle - vikings not loaded');
          return;
        }
        
        this.gameState.phase = 'battle';
        
        // Hide the ordinal loaders during battle
        this.hideDomLoaders();
        
        this.children.removeAll();
        this.createBackground();
        this.createLoadedFighters();
        this.createUI();
        
        if (this.statusText) this.statusText.textContent = 'Battle started! Choose your stance...';
    }
    
    private hideDomLoaders() {
      if (this.domLoaders.left) {
        this.domLoaders.left.style.display = 'none';
      }
      if (this.domLoaders.right) {
        this.domLoaders.right.style.display = 'none';
      }
    }
    
    private showDomLoaders() {
      if (this.domLoaders.left) {
        this.domLoaders.left.style.display = 'block';
      }
      if (this.domLoaders.right) {
        this.domLoaders.right.style.display = 'block';
      }
    }
    
    // Create fighters using loaded vikings instead of static sprites
    private createLoadedFighters() {
      const leftViking = this.gameState.loadedVikings.left;
      const rightViking = this.gameState.loadedVikings.right;
      
      if (leftViking && rightViking) {
        // Position the loaded sprites for battle - proper battle positions
        this.playerFighter = leftViking.sprite;
        this.opponentFighter = rightViking.sprite;
        
        // Battle positions: center arena with proper spacing
        this.playerFighter.setPosition(300, 380).setScale(1.2).setFlipX(false);
        this.opponentFighter.setPosition(500, 380).setScale(1.2).setFlipX(true);
        
        // Add player labels above sprites
        this.add.text(300, 320, 'PLAYER 1', { 
          fontSize: '14px', 
          color: '#00FF00', 
          fontFamily: 'Arial', 
          fontStyle: 'bold'
        }).setOrigin(0.5);
        
        this.add.text(500, 320, 'PLAYER 2', { 
          fontSize: '14px', 
          color: '#FF6B6B', 
          fontFamily: 'Arial', 
          fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Add health indicators
        this.add.text(300, 340, `HP: ${this.gameState.playerHealth}/${this.gameState.maxHealth}`, {
          fontSize: '12px',
          color: '#fff',
          fontFamily: 'Arial'
        }).setOrigin(0.5);
        
        this.add.text(500, 340, `HP: ${this.gameState.opponentHealth}/${this.gameState.maxHealth}`, {
          fontSize: '12px', 
          color: '#fff',
          fontFamily: 'Arial'
        }).setOrigin(0.5);
        
      } else {
        // Fallback to default sprites if something went wrong
        this.createFighters();
      }
    }
}
