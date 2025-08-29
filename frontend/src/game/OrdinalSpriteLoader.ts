import Phaser from 'phaser';

/**
 * OrdinalSpriteLoader - Loads sprites from Bitcoin Ordinals using OOAPI
 * Uses the proper OOAPI bridge pattern for reliable Ordinal integration
 * Vite-compatible version with proper module imports
 */

interface SpriteData {
    dataUrl: string;
    meta: any;
    inscriptionId: string;
    key: string;
}

interface AnimationConfig {
    frameRate?: number;
    repeat?: number;
}

export class OrdinalSpriteLoader {
    private scene: Phaser.Scene;
    private spriteCache: Map<string, SpriteData>;
    private ooAPI: any;
    private initialized: boolean;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.spriteCache = new Map();
        this.ooAPI = null;
        this.initialized = false;
    }

    private isBrowser(): boolean {
        return typeof window !== 'undefined' && typeof document !== 'undefined';
    }

    private inTestEnv(): boolean {
        return typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
    }

    async initialize() {
        if (this.initialized) return;

        if (!this.isBrowser()) {
            // SSR: use mock implementation
            this.createMockImplementation();
            return;
        }

        if (this.inTestEnv()) {
            // Test environment: allow real OOAPI testing
            console.log('Test environment detected - proceeding with real OOAPI initialization');
        }

        try {
            // Check if OOAPI is already available
            if ((window as any).ooAPI) {
                this.ooAPI = (window as any).ooAPI;
                this.initialized = true;
                console.log('OrdinalSpriteLoader initialized with existing OOAPI');
                return;
            }

            // Load the OOAPI bridge module using the real inscription ID
            const ooapiId = '37dc8be76b30e1142b829f2fcbaf3a45942f0aec71963d504901236bf1f86f07i21';
            const script = document.createElement('script');
            script.type = 'module';
            script.src = `https://ordinals.com/content/${ooapiId}`;
            
            await new Promise<void>((resolve, reject) => {
                script.onload = () => resolve();
                script.onerror = () => reject(new Error('Failed to load OOAPI bridge module'));
                document.head.appendChild(script);
            });

            // Wait for ooAPI to be available
            let attempts = 0;
            while (!(window as any).ooAPI && attempts < 50) {
                await this.sleep(100);
                attempts++;
            }

            this.ooAPI = (window as any).ooAPI;
            if (!this.ooAPI) {
                throw new Error('OOAPI bridge not properly loaded');
            }

            this.initialized = true;
            console.log('OrdinalSpriteLoader initialized with OOAPI bridge');

        } catch (error) {
            console.error('Failed to initialize OrdinalSpriteLoader:', error);
            // Fallback: create a mock implementation for development
            this.createMockImplementation();
        }
    }

    private createMockImplementation() {
        console.warn('Using mock OOAPI implementation - only for SSR environments');
        
        this.ooAPI = {
            getAssets: async () => {
                // Return mock sprite data for SSR only
                return [{
                    id: 'mock-sprite-1',
                    type: 'sprite',
                    data: {
                        cells: 4,
                        rows: 1,
                        frameWidth: 32,
                        frameHeight: 32
                    }
                }];
            },
            exportAsset: async (assetId: string) => {
                // Return a mock data URL for SSR only
                return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
            }
        };

        this.initialized = true;
    }

    async loadSpriteById(inscriptionId: string, spriteKey: string): Promise<SpriteData> {
        if (!this.initialized) {
            await this.initialize();
        }

        // Check cache first
        if (this.spriteCache.has(inscriptionId)) {
            console.log(`Using cached sprite for ${inscriptionId}`);
            return this.spriteCache.get(inscriptionId)!;
        }

        console.log(`Loading sprite from Ordinal: ${inscriptionId}`);

        try {
            // Create hidden iframe with accelerometer permission (following the template pattern)
            const iframe = document.createElement('iframe');
            iframe.style.position = 'absolute';
            iframe.style.width = '1px';
            iframe.style.height = '1px';
            iframe.style.opacity = '0';
            iframe.style.pointerEvents = 'none';
            iframe.style.border = 'none';
            iframe.allow = 'accelerometer; gyroscope; fullscreen';
            iframe.src = `https://ordinals.com/content/${inscriptionId}`;
            
            document.body.appendChild(iframe);

            // Wait for iframe to load
            await new Promise<void>((resolve) => {
                iframe.onload = () => resolve();
            });

            // Use the OOAPI bridge to get assets
            let assets = null;
            const startTime = Date.now();
            while (!assets && Date.now() - startTime < 12000) {
                try {
                    assets = await this.ooAPI.getAssets(iframe);
                } catch (error) {
                    await this.sleep(200);
                }
            }

            if (!assets || assets.length === 0) {
                throw new Error('No assets found in Ordinal');
            }

            // Find sprite asset (case tolerant)
            const spriteAsset = assets.find((asset: any) => asset.type === 'sprite' || asset.type === 'SPRITE');
            if (!spriteAsset) {
                throw new Error('No sprite found in Ordinal');
            }

            // Export the sprite asset
            let dataUrl = null;
            const exportStartTime = Date.now();
            while (!dataUrl && Date.now() - exportStartTime < 12000) {
                try {
                    dataUrl = await this.ooAPI.exportAsset(iframe, spriteAsset.id);
                    if (dataUrl && dataUrl.startsWith('data:')) {
                        break;
                    }
                } catch (error) {
                    await this.sleep(200);
                }
            }

            if (!dataUrl || !dataUrl.startsWith('data:')) {
                throw new Error('Failed to export sprite asset or invalid data URL');
            }

            // Create sprite data object
            const spriteData: SpriteData = {
                dataUrl: dataUrl,
                meta: spriteAsset.data,
                inscriptionId: inscriptionId,
                key: spriteKey
            };

            // Cache the sprite data
            this.spriteCache.set(inscriptionId, spriteData);

            // Clean up iframe
            if (iframe.parentNode) {
                iframe.parentNode.removeChild(iframe);
            }

            console.log(`Successfully loaded sprite: ${inscriptionId}`);
            return spriteData;

        } catch (error) {
            console.error(`Failed to load sprite ${inscriptionId}:`, error);
            throw error;
        }
    }

    async createAnimatedSprite(spriteData: SpriteData, x: number, y: number, animationConfig: AnimationConfig = {}): Promise<Phaser.GameObjects.Sprite | null> {
        if (!spriteData || !spriteData.dataUrl) {
            console.error('Invalid sprite data provided');
            return null;
        }

        try {
            // Load the image into Phaser
            const textureKey = `ordinal-${spriteData.key}`;
            
            // Create a temporary image to get dimensions
            const img = new Image();
            img.src = spriteData.dataUrl;
            
            return new Promise<Phaser.GameObjects.Sprite | null>((resolve) => {
                img.onload = () => {
                    // Add the texture to Phaser
                    this.scene.textures.addImage(textureKey, img);
                    
                    // Create animated sprite
                    const sprite = this.scene.add.sprite(x, y, textureKey);
                    
                    // Set up animation if meta data is available
                    if (spriteData.meta && spriteData.meta.cells > 1) {
                        const frameWidth = img.width / spriteData.meta.cells;
                        const frameHeight = img.height / spriteData.meta.rows;
                        
                        // Create animation frames
                        const frames: Phaser.Types.Animations.AnimationFrame[] = [];
                        for (let row = 0; row < spriteData.meta.rows; row++) {
                            for (let cell = 0; cell < spriteData.meta.cells; cell++) {
                                frames.push({
                                    key: textureKey,
                                    frame: {
                                        x: cell * frameWidth,
                                        y: row * frameHeight,
                                        width: frameWidth,
                                        height: frameHeight
                                    } as any
                                });
                            }
                        }
                        
                        // Create animation
                        const animKey = `${textureKey}-anim`;
                        this.scene.anims.create({
                            key: animKey,
                            frames: frames,
                            frameRate: animationConfig.frameRate || 6,
                            repeat: animationConfig.repeat || -1
                        });
                        
                        sprite.play(animKey);
                    }
                    
                    resolve(sprite);
                };
                
                img.onerror = () => {
                    console.error('Failed to load image from data URL');
                    resolve(null);
                };
            });
            
        } catch (error) {
            console.error('Error creating animated sprite:', error);
            return null;
        }
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    isValidInscriptionId(id: string): boolean {
        // Bitcoin transaction hashes are 64 hex characters followed by 'i' and a number
        // Allow for some flexibility in length for different inscription formats
        return /^[0-9a-f]{32,64}i\d+$/i.test(id.trim());
    }

    clearCache(): void {
        this.spriteCache.clear();
    }

    getCachedSprite(inscriptionId: string): SpriteData | undefined {
        return this.spriteCache.get(inscriptionId);
    }
}
