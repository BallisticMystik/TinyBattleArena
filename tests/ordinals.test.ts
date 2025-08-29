import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { Hono } from 'hono';
import ordinalsRouter from '../src/routes/ordinals';

// Store original fetch
const originalFetch = global.fetch;

// Mock fetch for testing
const createMockFetch = (response: any, ok: boolean = true) => {
  return () => Promise.resolve({
    ok,
    status: ok ? 200 : 404,
    headers: new Map([
      ['content-type', 'image/png']
    ]),
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
    ...response
  });
};

describe('Ordinals Proxy Endpoint', () => {
  let app: Hono;

  beforeEach(() => {
    app = new Hono();
    app.use('*', async (c, next) => {
      c.set('requestId', 'test-request-id');
      await next();
    });
    app.route('/ordinals', ordinalsRouter);
  });

  afterEach(() => {
    // Restore original fetch
    global.fetch = originalFetch;
  });

  describe('GET /ordinals/:id', () => {
    it('should validate Ordinal ID format', async () => {
      // Test invalid ID format
      const response = await app.request('/ordinals/invalid-id');
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
      expect(data.requestId).toBe('test-request-id');
    });

    it('should reject empty Ordinal ID', async () => {
      const response = await app.request('/ordinals/');
      const data = await response.json();

      expect(response.status).toBe(404); // Hono returns 404 for missing params
    });

    it('should reject Ordinal ID that is too long', async () => {
      const longId = 'a'.repeat(129) + 'i0';
      const response = await app.request(`/ordinals/${longId}`);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });

    it('should accept valid Ordinal ID format', async () => {
      // Mock successful fetch
      global.fetch = createMockFetch({});

      const validId = '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0';
      const response = await app.request(`/ordinals/${validId}`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('image/png');
      expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
      expect(response.headers.get('x-request-id')).toBe('test-request-id');
    });

    it('should handle 404 from upstream API', async () => {
      // Mock 404 response
      global.fetch = createMockFetch({}, false);

      const validId = '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0';
      const response = await app.request(`/ordinals/${validId}`);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Ordinal not found');
      expect(data.requestId).toBe('test-request-id');
      expect(data.details.ordinalId).toBe(validId);
      expect(data.details.upstreamStatus).toBe(404);
    });

    it('should handle 500 from upstream API', async () => {
      // Mock 500 response
      global.fetch = createMockFetch({ status: 500 }, false);

      const validId = '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0';
      const response = await app.request(`/ordinals/${validId}`);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to fetch Ordinal asset');
      expect(data.requestId).toBe('test-request-id');
      expect(data.details.ordinalId).toBe(validId);
      expect(data.details.upstreamStatus).toBe(500);
    });

    it('should handle network errors gracefully', async () => {
      // Mock network error
      global.fetch = () => Promise.reject(new Error('Network error'));

      const validId = '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0';
      const response = await app.request(`/ordinals/${validId}`);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Internal server error');
      expect(data.requestId).toBe('test-request-id');
      expect(data.details.ordinalId).toBe(validId);
      expect(data.details.message).toBe('Failed to fetch from upstream API');
    });

    it('should preserve content type from upstream', async () => {
      // Mock response with specific content type
      global.fetch = () => Promise.resolve({
        ok: true,
        status: 200,
        headers: new Map([
          ['content-type', 'application/json']
        ]),
        arrayBuffer: () => Promise.resolve(new ArrayBuffer(8))
      });

      const validId = '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0';
      const response = await app.request(`/ordinals/${validId}`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('application/json');
    });

    it('should use default content type when upstream does not provide one', async () => {
      // Mock response without content type
      global.fetch = () => Promise.resolve({
        ok: true,
        status: 200,
        headers: new Map(),
        arrayBuffer: () => Promise.resolve(new ArrayBuffer(8))
      });

      const validId = '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0';
      const response = await app.request(`/ordinals/${validId}`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('application/octet-stream');
    });

    it('should include proper headers in successful response', async () => {
      global.fetch = createMockFetch({});

      const validId = '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0';
      const response = await app.request(`/ordinals/${validId}`);

      expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
      expect(response.headers.get('x-request-id')).toBe('test-request-id');
      expect(response.headers.get('content-type')).toBe('image/png');
    });
  });

  describe('Zod Validation', () => {
    it('should accept valid Ordinal IDs', async () => {
      global.fetch = createMockFetch({});

      const validIds = [
        '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0',
        'abc123def456i1',
        '1234567890abcdefi42'
      ];

      for (const id of validIds) {
        const response = await app.request(`/ordinals/${id}`);
        expect(response.status).toBe(200);
      }
    });

    it('should reject invalid Ordinal ID formats', async () => {
      const invalidIds = [
        '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0!',
        'abc123def456@i1',
        '1234567890abcdef#i42',
        'invalid-chars',
        '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799', // missing i + index
        '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i', // missing index
        '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799ia' // invalid index
      ];

      for (const id of invalidIds) {
        const response = await app.request(`/ordinals/${id}`);
        const data = await response.json();
        expect(response.status).toBe(400);
        expect(data.error).toBeDefined();
      }
    });
  });
});
