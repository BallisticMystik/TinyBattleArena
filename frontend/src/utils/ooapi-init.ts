/**
 * OOAPI Initialization Module
 * Handles proper loading and initialization of the OOAPI bridge
 */

interface OOAPIConfig {
    enabled: boolean;
    fallbackMode: boolean;
}

class OOAPIManager {
    private static instance: OOAPIManager;
    private initialized: boolean = false;
    private config: OOAPIConfig = {
        enabled: true,
        fallbackMode: false
    };

    private constructor() {}

    static getInstance(): OOAPIManager {
        if (!OOAPIManager.instance) {
            OOAPIManager.instance = new OOAPIManager();
        }
        return OOAPIManager.instance;
    }

    async initialize(): Promise<boolean> {
        if (this.initialized) {
            return true;
        }

        try {
            // Check if we're in a browser environment
            if (typeof window === 'undefined') {
                console.log('OOAPI: Not in browser environment');
                this.config.fallbackMode = true;
                this.initialized = true;
                return true;
            }

            // In development mode, use fallback mode by default
            // This allows the game to work without requiring real Ordinals
            if (import.meta.env?.DEV) {
                console.log('OOAPI: Development mode detected, using fallback mode');
                this.config.fallbackMode = true;
            }

            // Check if OOAPIBridgeClient is available globally
            if (typeof (window as any).OOAPIBridgeClient === 'undefined') {
                console.log('OOAPI: OOAPIBridgeClient not available globally, using fallback mode');
                this.config.fallbackMode = true;
            }

            this.initialized = true;
            console.log('OOAPI: Initialization complete', { 
                enabled: this.config.enabled, 
                fallbackMode: this.config.fallbackMode 
            });
            return true;

        } catch (error) {
            console.error('OOAPI: Initialization failed:', error);
            this.config.fallbackMode = true;
            this.initialized = true;
            return true; // Return true even in fallback mode
        }
    }

    isEnabled(): boolean {
        return this.config.enabled;
    }

    isFallbackMode(): boolean {
        return this.config.fallbackMode;
    }

    getConfig(): OOAPIConfig {
        return { ...this.config };
    }

    createBridge(iframe: HTMLIFrameElement): any | null {
        if (this.config.fallbackMode) {
            return null;
        }

        // Check if OOAPIBridgeClient is available globally
        if (typeof (window as any).OOAPIBridgeClient === 'undefined') {
            console.error('OOAPI: OOAPIBridgeClient not available');
            return null;
        }

        try {
            return new (window as any).OOAPIBridgeClient(iframe);
        } catch (error) {
            console.error('OOAPI: Failed to create bridge:', error);
            return null;
        }
    }
}

// Export singleton instance
export const ooapiManager = OOAPIManager.getInstance();

// Export for convenience
export const OOAPIBridgeClient = (window as any)?.OOAPIBridgeClient;
