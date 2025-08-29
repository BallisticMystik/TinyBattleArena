import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { executeBattle } from '../shared/battle-engine';
import { BattleRequestSchema, BattleResponseSchema, BattleErrorResponseSchema } from '../schemas/battle';
import type { BattleResolutionRequest, BattleResolutionResponse, BattleErrorResponse } from '../types/simple-routes';

/**
 * Battle API routes
 * Implements battle resolution endpoint following our development rules
 */
export const battleRouter = new Hono();

battleRouter.post('/resolve', 
  zValidator('json', BattleRequestSchema),
  async (c: any) => {
    const requestId = c.get('requestId') as string;
    const requestData = c.req.valid('json');
    
    try {
      console.info('Battle resolution request received', { 
        requestId, 
        unitA: requestData.unitA.name,
        unitB: requestData.unitB.name 
      });
      
      // Execute battle using the shared engine
      const battleResult = await executeBattle(requestData);
      
      // Validate response against schema
      const validatedResponse = BattleResponseSchema.parse(battleResult);
      
      console.info('Battle resolution completed successfully', { 
        requestId, 
        winner: validatedResponse.winner?.name,
        rounds: validatedResponse.rounds.length 
      });
      
      return c.json(validatedResponse);
      
    } catch (error) {
      console.error('Battle resolution failed:', error, { requestId });
      
      // Handle validation errors specifically
      if (error instanceof Error && error.name === 'ZodError') {
        return c.json({
          error: 'Invalid battle request data',
          requestId,
          timestamp: new Date().toISOString(),
          details: {
            message: 'Request validation failed',
            validationErrors: error.message
          }
        } as BattleErrorResponse, 400);
      }
      
      // Handle other errors
      return c.json({
        error: 'Battle resolution failed',
        requestId,
        timestamp: new Date().toISOString(),
        details: {
          message: 'Internal battle engine error',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      } as BattleErrorResponse, 500);
    }
  }
);

export default battleRouter;
