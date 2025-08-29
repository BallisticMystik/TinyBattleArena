/**
 * Test Real Ordinal Integration
 * This file tests loading the actual inscription ID provided by the user
 */

import { OrdinalSpriteLoader } from './game/OrdinalSpriteLoader';

// Mock Phaser scene for testing
const mockScene = {
    textures: {
        addImage: (key: string, img: HTMLImageElement) => {
            console.log(`✅ Texture added: ${key} (${img.width}x${img.height})`);
        }
    },
    add: {
        sprite: (x: number, y: number, key: string) => {
            console.log(`✅ Sprite created at (${x}, ${y}) with key: ${key}`);
            return {
                setScale: (scale: number) => console.log(`Scale set: ${scale}`),
                setPosition: (x: number, y: number) => console.log(`Position set: (${x}, ${y})`),
                play: (animKey: string) => console.log(`Animation playing: ${animKey}`)
            };
        }
    },
    anims: {
        create: (config: any) => {
            console.log(`✅ Animation created: ${config.key} with ${config.frames?.length || 0} frames`);
        }
    }
};

export async function testRealOrdinal(): Promise<void> {
    try {
        console.log('🚀 Testing Real Ordinal Integration');
        console.log('==================================');
        
        const realInscriptionId = '37dc8be76b30e1142b829f2fcbaf3a45942f0aec71963d504901236bf1f86f07i21';
        console.log(`📋 Inscription ID: ${realInscriptionId}`);
        
        // Test 1: Validate inscription ID format
        const loader = new OrdinalSpriteLoader(mockScene as any);
        
        if (loader.isValidInscriptionId(realInscriptionId)) {
            console.log('✅ Inscription ID format is valid');
        } else {
            console.log('❌ Inscription ID format is invalid');
            return;
        }
        
        // Test 2: Initialize loader
        console.log('\n🔄 Initializing OrdinalSpriteLoader...');
        await loader.initialize();
        console.log('✅ Loader initialized successfully');
        
        // Test 3: Load the real sprite
        console.log('\n🔄 Loading sprite from Ordinal...');
        const startTime = Date.now();
        
        try {
            const spriteData = await loader.loadSpriteById(realInscriptionId, 'viking-sprite');
            const loadTime = Date.now() - startTime;
            
            console.log('✅ Sprite loaded successfully!');
            console.log(`⏱️  Load time: ${loadTime}ms`);
            console.log('📊 Sprite data:', {
                inscriptionId: spriteData.inscriptionId,
                key: spriteData.key,
                hasDataUrl: !!spriteData.dataUrl,
                dataUrlPrefix: spriteData.dataUrl?.substring(0, 50) + '...',
                dataUrlLength: spriteData.dataUrl?.length || 0,
                meta: spriteData.meta
            });
            
            // Test 4: Create animated sprite
            if (spriteData.dataUrl) {
                console.log('\n🔄 Creating animated sprite...');
                const sprite = await loader.createAnimatedSprite(spriteData, 400, 300, {
                    frameRate: 6,
                    repeat: -1
                });
                
                if (sprite) {
                    console.log('✅ Animated sprite created successfully!');
                } else {
                    console.log('⚠️  Animated sprite creation returned null');
                }
            }
            
            // Test 5: Test caching
            console.log('\n🔄 Testing sprite caching...');
            const cachedSprite = loader.getCachedSprite(realInscriptionId);
            if (cachedSprite) {
                console.log('✅ Sprite is properly cached');
            } else {
                console.log('⚠️  Sprite not found in cache');
            }
            
            console.log('\n🎉 Real Ordinal integration test completed successfully!');
            
        } catch (loadError) {
            const loadTime = Date.now() - startTime;
            console.log(`❌ Sprite loading failed after ${loadTime}ms:`, loadError);
            
            // Check if it's a network/OOAPI issue
            if (loadError instanceof Error) {
                if (loadError.message.includes('No assets found')) {
                    console.log('💡 This inscription might not contain sprite assets');
                } else if (loadError.message.includes('Failed to load OOAPI')) {
                    console.log('💡 OOAPI bridge failed to load - check network connection');
                } else if (loadError.message.includes('export sprite asset')) {
                    console.log('💡 Asset found but export failed - might not be a sprite');
                }
            }
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
}

// Auto-run test if in browser environment
if (typeof window !== 'undefined') {
    console.log('🌐 Browser environment detected');
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => testRealOrdinal(), 1000);
        });
    } else {
        setTimeout(() => testRealOrdinal(), 1000);
    }
} else {
    console.log('🟦 Non-browser environment - test will not auto-run');
}