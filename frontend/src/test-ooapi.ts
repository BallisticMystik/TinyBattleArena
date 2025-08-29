/**
 * Test OOapi Integration
 * This file tests the OOapi library loading and OrdinalSpriteLoader functionality
 */

import { OrdinalSpriteLoader } from './game/OrdinalSpriteLoader';

// Mock Phaser scene for testing
const mockScene = {
    textures: {
        addImage: (key: string, img: HTMLImageElement) => {
            console.log(`Added texture: ${key}`);
        }
    },
    add: {
        sprite: (x: number, y: number, key: string) => {
            console.log(`Created sprite at (${x}, ${y}) with key: ${key}`);
            return {
                setScale: (scale: number) => console.log(`Set scale: ${scale}`),
                setPosition: (x: number, y: number) => console.log(`Set position: (${x}, ${y})`),
                play: (animKey: string) => console.log(`Playing animation: ${animKey}`)
            };
        }
    },
    anims: {
        create: (config: any) => {
            console.log(`Created animation: ${config.key}`);
        }
    }
};

export async function testOOapiIntegration(): Promise<boolean> {
    try {
        console.log('🧪 Testing OOapi Integration with real inscription ID...');
        
        // Remove any mock implementations - use real OOAPI
        if (typeof window !== 'undefined') {
            // Clear any existing mocks
            delete (window as any).OOAPIBridgeClient;
            delete (window as any).ooAPI;
            delete (window as any).OrdinalType;
        }
        
        // Test 1: Create OrdinalSpriteLoader
        const loader = new OrdinalSpriteLoader(mockScene as any);
        console.log('✅ OrdinalSpriteLoader created successfully');
        
        // Test 2: Initialize the loader
        await loader.initialize();
        console.log('✅ OrdinalSpriteLoader initialized successfully');
        
        // Test 3: Test inscription ID validation
        const validId = '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdefi123';
        const invalidId = 'invalid-id';
        
        if (loader.isValidInscriptionId(validId)) {
            console.log('✅ Valid inscription ID validation works');
        } else {
            throw new Error('Valid inscription ID validation failed');
        }
        
        if (!loader.isValidInscriptionId(invalidId)) {
            console.log('✅ Invalid inscription ID validation works');
        } else {
            throw new Error('Invalid inscription ID validation failed');
        }
        
        // Test 4: Test real sprite loading with the provided inscription ID
        try {
            const realInscriptionId = '37dc8be76b30e1142b829f2fcbaf3a45942f0aec71963d504901236bf1f86f07i21';
            console.log(`🔄 Attempting to load real sprite: ${realInscriptionId}`);
            
            const spriteData = await loader.loadSpriteById(realInscriptionId, 'test-sprite');
            console.log('✅ Real sprite loading works:', {
                inscriptionId: spriteData.inscriptionId,
                key: spriteData.key,
                hasDataUrl: !!spriteData.dataUrl,
                dataUrlLength: spriteData.dataUrl?.length || 0,
                meta: spriteData.meta
            });
        } catch (error) {
            console.log('⚠️ Real sprite loading failed:', error);
            return false;
        }
        
        console.log('🎉 OOapi integration test completed successfully!');
        return true;
        
    } catch (error) {
        console.error('❌ OOapi integration test failed:', error);
        return false;
    }
}

// Auto-run test if this file is imported
if (typeof window !== 'undefined') {
    // Only run in browser environment
    setTimeout(() => {
        testOOapiIntegration();
    }, 1000);
}
