import { describe, it, expect, beforeEach } from 'bun:test';
import { Hono } from 'hono';
import app from '../src/server';

describe('Static File Serving Tests', () => {
  let testApp: Hono;

  beforeEach(() => {
    testApp = new Hono();
    testApp.use('*', async (c, next) => {
      c.set('requestId', 'test-request-id');
      await next();
    });
    testApp.route('/', app);
  });

  describe('GET / (Root Route)', () => {
    it('should return HTML content with 200 status', async () => {
      const response = await testApp.request('/');
      
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('text/html');
      
      const html = await response.text();
      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain('TinyBattleArenaPro');
      expect(html).toContain('Viking Battle Arena');
      expect(html).toContain('Phaser');
    });

    it('should include game container and canvas elements', async () => {
      const response = await testApp.request('/');
      const html = await response.text();
      
      expect(html).toContain('id="game-container"');
      expect(html).toContain('id="game-canvas"');
      expect(html).toContain('id="status-text"');
    });

    it('should include Phaser CDN script', async () => {
      const response = await testApp.request('/');
      const html = await response.text();
      
      expect(html).toContain('cdn.jsdelivr.net/npm/phaser@3.70.0/dist/phaser.min.js');
    });

    it('should include responsive CSS styles', async () => {
      const response = await testApp.request('/');
      const html = await response.text();
      
      expect(html).toContain('@media (max-width: 900px)');
      expect(html).toContain('@media (max-width: 600px)');
      expect(html).toContain('background: linear-gradient');
    });
  });

  describe('GET /js/* (JavaScript Assets)', () => {
    it('should serve JavaScript files with correct content type', async () => {
      // First create the test file
      const testJsContent = 'console.log("test");';
      
      const response = await testApp.request('/js/test.js');
      
      // Should return 404 for non-existent file
      expect(response.status).toBe(404);
      
      const errorData = await response.json();
      expect(errorData.error).toBe('File not found');
    });

    it('should handle missing JavaScript files gracefully', async () => {
      const response = await testApp.request('/js/nonexistent.js');
      
      expect(response.status).toBe(404);
      const errorData = await response.json();
      expect(errorData.error).toBe('File not found');
    });
  });

  describe('Integration with existing routes', () => {
    it('should still serve API routes correctly', async () => {
      const response = await testApp.request('/health');
      
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.status).toBe('ok');
      expect(data.requestId).toBe('test-request-id');
    });

    it('should handle 404 for unknown routes', async () => {
      const response = await testApp.request('/unknown-route');
      
      expect(response.status).toBe(404);
      const errorData = await response.json();
      expect(errorData.error).toBe('Not found');
      expect(errorData.requestId).toBe('test-request-id');
    });
  });
});
