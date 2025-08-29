/**
 * OrdinalSpriteLoader - Loads sprites from Bitcoin Ordinals using OOAPI
 * Uses the @open-ordinal/api library for Ordinal integration
 */

class OrdinalSpriteLoader {
    constructor(scene) {
        this.scene = scene;
        this.spriteCache = new Map();
        this.ooAPI = null;
        this.initialized = false;
    }

    async initialize() {
        if (this.initialized) return;
        
        try {
            // Import the OOAPI library from the browser-compatible version
            const ooAPIModule = await import('/ooapi/open-ordinal-api.min.js');
            this.OOAPIBridgeClient = ooAPIModule.OOAPIBridgeClient;
            this.OrdinalType = ooAPIModule.OrdinalType;
            this.initialized = true;
            console.log('OrdinalSpriteLoader initialized with OOAPI');
        } catch (error) {
            console.error('Failed to initialize OrdinalSpriteLoader:', error);
            throw error;
        }
    }

    async loadSpriteById(inscriptionId, spriteKey) {
        if (!this.initialized) {
            await this.initialize();
        }

        // Check cache first
        if (this.spriteCache.has(inscriptionId)) {
            console.log(`Using cached sprite for ${inscriptionId}`);
            return this.spriteCache.get(inscriptionId);
        }

        console.log(`Loading sprite from Ordinal: ${inscriptionId}`);

        try {
            // Create hidden iframe to load the Ordinal
            const iframe = document.createElement('iframe');
            iframe.style.position = 'absolute';
            iframe.style.width = '1px';
            iframe.style.height = '1px';
            iframe.style.opacity = '0';
            iframe.style.pointerEvents = 'none';
            iframe.style.border = 'none';
            iframe.allow = '';
            iframe.src = `https://ordinals.com/content/${inscriptionId}`;
            
            document.body.appendChild(iframe);

            // Wait for iframe to load
            await new Promise((resolve) => {
                iframe.onload = resolve;
            });

            // Create OOAPI bridge client
            const client = new this.OOAPIBridgeClient(iframe);

            // Get assets from the Ordinal
            let assets = null;
            const startTime = Date.now();
            while (!assets && Date.now() - startTime < 5000) {
                try {
                    assets = await client.getAssets();
                } catch (error) {
                    await this.sleep(200);
                }
            }

            if (!assets) {
                throw new Error('No assets found in Ordinal');
            }

            // Find sprite asset
            const spriteAsset = assets.find(asset => asset.type === this.OrdinalType.SPRITE);
            if (!spriteAsset) {
                throw new Error('No sprite found in Ordinal');
            }

            // Export the sprite asset
            let dataUrl = null;
            const exportStartTime = Date.now();
            while (!dataUrl && Date.now() - exportStartTime < 5000) {
                try {
                    dataUrl = await client.exportAsset(spriteAsset.id);
                } catch (error) {
                    await this.sleep(200);
                }
            }

            if (!dataUrl) {
                throw new Error('Failed to export sprite asset');
            }

            // Create sprite data object
            const spriteData = {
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

    createAnimatedSprite(spriteData, x, y, animationConfig = {}) {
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
            
            return new Promise((resolve) => {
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
                        const frames = [];
                        for (let row = 0; row < spriteData.meta.rows; row++) {
                            for (let cell = 0; cell < spriteData.meta.cells; cell++) {
                                frames.push({
                                    key: textureKey,
                                    frame: {
                                        x: cell * frameWidth,
                                        y: row * frameHeight,
                                        width: frameWidth,
                                        height: frameHeight
                                    }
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

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    isValidInscriptionId(id) {
        return /^[0-9a-f]{64}i\d+$/i.test(id.trim());
    }

    clearCache() {
        this.spriteCache.clear();
    }

    getCachedSprite(inscriptionId) {
        return this.spriteCache.get(inscriptionId);
    }
}

// Export for global access
window.OrdinalSpriteLoader = OrdinalSpriteLoader;
