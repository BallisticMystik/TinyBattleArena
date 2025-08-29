import { describe, it, expect, beforeEach } from 'bun:test';
import { Hono } from 'hono';
import app from '../src/server';

describe('API Integration Tests', () => {
  let testApp: Hono;

  beforeEach(() => {
    testApp = new Hono();
    testApp.use('*', async (c, next) => {
      c.set('requestId', 'test-request-id');
      await next();
    });
    testApp.route('/', app);
  });

  describe('Core API Routes', () => {
    describe('GET /health', () => {
      it('should return health status with 200', async () => {
        const response = await testApp.request('/health');
        
        expect(response.status).toBe(200);
        expect(response.headers.get('content-type')).toContain('application/json');
        
        const data = await response.json();
        expect(data.status).toBe('ok');
        expect(data.timestamp).toBeDefined();
        expect(data.requestId).toBeDefined();
        expect(data.uptime).toBeDefined();
        expect(typeof data.uptime).toBe('number');
        expect(data.uptime).toBeGreaterThan(0);
      });

      it('should include proper headers', async () => {
        const response = await testApp.request('/health');
        
        expect(response.headers.get('x-request-id')).toBeDefined();
      });
    });

    describe('GET /version', () => {
      it('should return version information with 200', async () => {
        const response = await testApp.request('/version');
        
        expect(response.status).toBe(200);
        expect(response.headers.get('content-type')).toContain('application/json');
        
        const data = await response.json();
        expect(data.version).toBeDefined();
        expect(data.name).toBe('TinyBattleArenaPro');
        expect(data.environment).toBeDefined();
        expect(data.requestId).toBeDefined();
        expect(data.timestamp).toBeDefined();
      });

      it('should include proper headers', async () => {
        const response = await testApp.request('/version');
        
        expect(response.headers.get('x-request-id')).toBeDefined();
      });
    });

    describe('GET /config', () => {
      it('should return configuration with 200', async () => {
        const response = await testApp.request('/config');
        
        expect(response.status).toBe(200);
        expect(response.headers.get('content-type')).toContain('application/json');
        
        const data = await response.json();
        expect(data.version).toBeDefined();
        expect(data.environment).toBeDefined();
        expect(data.ordinalsApiBase).toBeDefined();
        expect(data.features).toBeDefined();
        expect(Array.isArray(data.features)).toBe(true);
        expect(data.requestId).toBeDefined();
        
        // Verify expected features
        expect(data.features).toContain('battle-engine');
        expect(data.features).toContain('ordinals-integration');
        expect(data.features).toContain('real-time-combat');
      });

      it('should include proper headers', async () => {
        const response = await testApp.request('/config');
        
        expect(response.headers.get('x-request-id')).toBeDefined();
      });

      it('should have correct ordinals API base URL', async () => {
        const response = await testApp.request('/config');
        const data = await response.json();
        
        expect(data.ordinalsApiBase).toBe('https://api.openordinal.com');
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 for unknown routes', async () => {
      const response = await testApp.request('/unknown-route');
      
      expect(response.status).toBe(404);
      expect(response.headers.get('content-type')).toContain('text/plain');
      
      const data = await response.text();
      expect(data).toContain('Not found');
    });

    it('should handle malformed JSON in POST requests', async () => {
      const response = await testApp.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: 'invalid json'
      });
      
      expect(response.status).toBe(400);
      expect(response.headers.get('content-type')).toContain('application/json');
      
      const data = await response.json();
      expect(data.error).toBeDefined();
      expect(data.requestId).toBeDefined();
    });

    it('should handle missing Content-Type header', async () => {
      const response = await testApp.request('/battle/resolve', {
        method: 'POST',
        body: JSON.stringify({ test: 'data' })
      });
      
      expect(response.status).toBe(400);
      expect(response.headers.get('content-type')).toContain('application/json');
      
      const data = await response.json();
      expect(data.error).toBeDefined();
      expect(data.requestId).toBeDefined();
    });
  });

  describe('Middleware Integration', () => {
    it('should include request ID in all responses', async () => {
      const routes = ['/health', '/version', '/config'];
      
      for (const route of routes) {
        const response = await testApp.request(route);
        const data = await response.json();
        
        expect(data.requestId).toBeDefined();
        expect(response.headers.get('x-request-id')).toBeDefined();
      }
    });

    it('should include CORS headers', async () => {
      const response = await testApp.request('/health');
      
      expect(response.headers.get('access-control-allow-origin')).toBe('*');
      expect(response.headers.get('access-control-allow-methods')).toBeDefined();
      expect(response.headers.get('access-control-allow-headers')).toBeDefined();
    });

    it('should handle OPTIONS requests for CORS preflight', async () => {
      const response = await testApp.request('/health', {
        method: 'OPTIONS',
        headers: {
          'Origin': 'http://localhost:3000',
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'Content-Type'
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.headers.get('access-control-allow-origin')).toBe('*');
    });
  });

  describe('Performance and Reliability', () => {
    it('should handle concurrent requests', async () => {
      const promises = Array.from({ length: 10 }, () => 
        testApp.request('/health')
      );
      
      const responses = await Promise.all(promises);
      
      for (const response of responses) {
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.status).toBe('ok');
      }
    });

    it('should return consistent response structure', async () => {
      const routes = ['/health', '/version', '/config'];
      
      for (const route of routes) {
        const response = await testApp.request(route);
        const data = await response.json();
        
        // All responses should have these common fields
        expect(data.requestId).toBeDefined();
        expect(data.timestamp).toBeDefined();
        expect(typeof data.timestamp).toBe('string');
        
        // Verify timestamp is recent
        const timestamp = new Date(data.timestamp);
        const now = new Date();
        const diff = Math.abs(now.getTime() - timestamp.getTime());
        expect(diff).toBeLessThan(5000); // Within 5 seconds
      }
    });
  });

  describe('Environment Configuration', () => {
    it('should reflect environment variables correctly', async () => {
      const response = await testApp.request('/config');
      const data = await response.json();
      
      expect(data.environment).toBe(process.env.NODE_ENV || 'development');
      expect(data.ordinalsApiBase).toBe(process.env.ORDINALS_API_BASE || 'https://api.openordinal.com');
    });
  });
});
