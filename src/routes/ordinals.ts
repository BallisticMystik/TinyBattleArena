import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

// Zod schema for Ordinal ID validation
// Ordinal IDs are typically hex strings ending with 'i' + index
const ordinalIdSchema = z.object({
  id: z.string()
    .regex(/^[a-fA-F0-9]+i[0-9]+$/, 'Invalid Ordinal ID format - must be hex string ending with i + index')
    .min(1, 'Ordinal ID is required')
    .max(128, 'Ordinal ID too long')
});

// Open Ordinal API base URL from environment
const ORDINALS_API_BASE = process.env.ORDINALS_API_BASE || 'https://api.openordinal.com';

/**
 * Proxy endpoint for fetching Ordinal assets
 * Follows our development rules for validation, error handling, and response format
 */
export const ordinalsRouter = new Hono();

ordinalsRouter.get('/:id', 
  zValidator('param', ordinalIdSchema),
  async (c) => {
    const { id } = c.req.valid('param');
    const requestId = c.get('requestId');
    
    try {
      console.info(`Fetching Ordinal asset for ID: ${id}`, { requestId });
      
      // Fetch from Open Ordinal API
      const response = await fetch(`${ORDINALS_API_BASE}/asset/${id}`, {
        headers: {
          'Accept': '*/*',
          'User-Agent': 'TinyBattleArenaPro/1.0'
        }
      });

      if (!response.ok) {
        // Map upstream errors to structured responses
        const errorMessage = response.status === 404 
          ? 'Ordinal not found' 
          : 'Failed to fetch Ordinal asset';
        
        console.warn(`Upstream error for Ordinal ${id}: ${response.status}`, { requestId });
        
        return c.json({
          error: errorMessage,
          requestId,
          timestamp: new Date().toISOString(),
          details: {
            ordinalId: id,
            upstreamStatus: response.status
          }
        }, response.status);
      }

      // Get the content type from upstream
      const contentType = response.headers.get('content-type') || 'application/octet-stream';
      
      // Set cache headers for performance
      c.header('Cache-Control', 'public, max-age=3600'); // 1 hour cache
      c.header('Content-Type', contentType);
      
      // Stream the response to avoid loading large assets into memory
      const data = await response.arrayBuffer();
      
      console.info(`Successfully fetched Ordinal asset: ${id}`, { 
        requestId, 
        size: data.byteLength,
        contentType 
      });

      return new Response(data, {
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=3600',
          'X-Request-ID': requestId
        }
      });

    } catch (error) {
      console.error(`Error fetching Ordinal ${id}:`, error, { requestId });
      
      return c.json({
        error: 'Internal server error',
        requestId,
        timestamp: new Date().toISOString(),
        details: {
          ordinalId: id,
          message: 'Failed to fetch from upstream API'
        }
      }, 500);
    }
  }
);

export default ordinalsRouter;
