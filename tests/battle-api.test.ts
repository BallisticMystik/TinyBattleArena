import { describe, it, expect, beforeEach } from 'bun:test';
import { Hono } from 'hono';
import battleRouter from '../src/routes/battle';

describe('Battle API Integration Tests', () => {
  let app: Hono;

  beforeEach(() => {
    app = new Hono();
    app.use('*', async (c, next) => {
      c.set('requestId', 'test-request-id');
      await next();
    });
    app.route('/battle', battleRouter);
  });

  describe('POST /battle/resolve', () => {
    it('should resolve a valid battle request', async () => {
      const requestBody = {
        unitA: {
          id: 'viking-a',
          name: 'Viking A',
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [
          {
            unitAStance: 'aggressive',
            unitBStance: 'defense',
            unitATiming: 'good',
            unitBTiming: 'ok'
          }
        ]
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.requestId).toBe('test-request-id');
      expect(result.timestamp).toBeDefined();
      expect(result.result).toBeDefined();
      expect(result.result.rounds).toBe(1);
      expect(result.result.isComplete).toBe(true);
      expect(result.result.log).toHaveLength(1);
      expect(result.result.winner).toBeDefined();
    });

    it('should handle multi-round battles', async () => {
      const requestBody = {
        unitA: {
          id: 'viking-a',
          name: 'Viking A',
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [
          {
            unitAStance: 'aggressive',
            unitBStance: 'defense',
            unitATiming: 'good',
            unitBTiming: 'ok'
          },
          {
            unitAStance: 'feint',
            unitBStance: 'aggressive',
            unitATiming: 'perfect',
            unitBTiming: 'miss'
          }
        ]
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.result.rounds).toBe(2);
      expect(result.result.isComplete).toBe(true);
      expect(result.result.log).toHaveLength(2);
    });

    it('should validate unit data', async () => {
      const invalidRequest = {
        unitA: {
          id: 'viking-a',
          name: '', // Invalid: empty name
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [
          {
            unitAStance: 'aggressive',
            unitBStance: 'defense',
            unitATiming: 'good',
            unitBTiming: 'ok'
          }
        ]
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidRequest)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
      expect(result.requestId).toBe('test-request-id');
    });

    it('should validate stance values', async () => {
      const invalidRequest = {
        unitA: {
          id: 'viking-a',
          name: 'Viking A',
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [
          {
            unitAStance: 'invalid-stance', // Invalid stance
            unitBStance: 'defense',
            unitATiming: 'good',
            unitBTiming: 'ok'
          }
        ]
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidRequest)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should validate timing values', async () => {
      const invalidRequest = {
        unitA: {
          id: 'viking-a',
          name: 'Viking A',
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [
          {
            unitAStance: 'aggressive',
            unitBStance: 'defense',
            unitATiming: 'invalid-timing', // Invalid timing
            unitBTiming: 'ok'
          }
        ]
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidRequest)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should validate unit IDs are different', async () => {
      const invalidRequest = {
        unitA: {
          id: 'same-id',
          name: 'Viking A',
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'same-id', // Same ID as unitA
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [
          {
            unitAStance: 'aggressive',
            unitBStance: 'defense',
            unitATiming: 'good',
            unitBTiming: 'ok'
          }
        ]
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidRequest)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should validate health cannot exceed maxHealth', async () => {
      const invalidRequest = {
        unitA: {
          id: 'viking-a',
          name: 'Viking A',
          health: 40, // Higher than maxHealth
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [
          {
            unitAStance: 'aggressive',
            unitBStance: 'defense',
            unitATiming: 'good',
            unitBTiming: 'ok'
          }
        ]
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidRequest)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should handle empty rounds array', async () => {
      const invalidRequest = {
        unitA: {
          id: 'viking-a',
          name: 'Viking A',
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [] // Empty rounds array
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidRequest)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should handle too many rounds', async () => {
      const rounds = Array.from({ length: 51 }, (_, i) => ({
        unitAStance: 'aggressive' as const,
        unitBStance: 'defense' as const,
        unitATiming: 'ok' as const,
        unitBTiming: 'ok' as const
      }));

      const invalidRequest = {
        unitA: {
          id: 'viking-a',
          name: 'Viking A',
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidRequest)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should handle malformed JSON', async () => {
      const response = await app.request('/battle/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: 'invalid json'
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should handle missing Content-Type header', async () => {
      const requestBody = {
        unitA: {
          id: 'viking-a',
          name: 'Viking A',
          health: 30,
          maxHealth: 30,
          attack: 10,
          defense: 2,
          speed: 5,
          ordinalId: 'viking-a-ordinal'
        },
        unitB: {
          id: 'viking-b',
          name: 'Viking B',
          health: 25,
          maxHealth: 25,
          attack: 8,
          defense: 1,
          speed: 3,
          ordinalId: 'viking-b-ordinal'
        },
        rounds: [
          {
            unitAStance: 'aggressive',
            unitBStance: 'defense',
            unitATiming: 'good',
            unitBTiming: 'ok'
          }
        ]
      };

      const response = await app.request('/battle/resolve', {
        method: 'POST',
        body: JSON.stringify(requestBody)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });
  });
});
