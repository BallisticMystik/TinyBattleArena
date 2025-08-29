/**
 * Simplified TypeScript types for API routes
 * Focuses on essential types without over-engineering Hono integration
 */

// ============================================================================
// BATTLE ROUTES TYPES
// ============================================================================

/**
 * Battle resolution request data
 */
export interface BattleResolutionRequest {
  unitA: {
    id: string;
    name: string;
    health: number;
    maxHealth: number;
    attack: number;
    defense: number;
    speed: number;
    ordinalId: string;
  };
  unitB: {
    id: string;
    name: string;
    health: number;
    maxHealth: number;
    attack: number;
    defense: number;
    speed: number;
    ordinalId: string;
  };
  rounds: Array<{
    unitAStance: 'aggressive' | 'feint' | 'defense';
    unitBStance: 'aggressive' | 'feint' | 'defense';
    unitATiming: 'miss' | 'ok' | 'good' | 'perfect';
    unitBTiming: 'miss' | 'ok' | 'good' | 'perfect';
  }>;
}

/**
 * Battle resolution response data
 */
export interface BattleResolutionResponse {
  success: true;
  result: {
    winner: {
      id: string;
      name: string;
      health: number;
      maxHealth: number;
      attack: number;
      defense: number;
      speed: number;
      ordinalId: string;
    } | null;
    rounds: number;
    log: Array<{
      round: number;
      unitA_dmg: number;
      unitB_dmg: number;
      unitA_hp: number;
      unitB_hp: number;
      unitA_stance: 'aggressive' | 'feint' | 'defense';
      unitB_stance: 'aggressive' | 'feint' | 'defense';
      unitA_timing: 'miss' | 'ok' | 'good' | 'perfect';
      unitB_timing: 'miss' | 'ok' | 'good' | 'perfect';
    }>;
    isComplete: boolean;
  };
  requestId: string;
  timestamp: string;
}

/**
 * Battle error response data
 */
export interface BattleErrorResponse {
  error: string;
  requestId: string;
  timestamp: string;
  details: {
    message: string;
  };
}

// ============================================================================
// ORDINALS ROUTES TYPES
// ============================================================================

/**
 * Ordinal ID parameter
 */
export interface OrdinalIdParam {
  id: string;
}

/**
 * Ordinal asset response metadata
 */
export interface OrdinalAssetMetadata {
  ordinalId: string;
  contentType: string;
  size: number;
  requestId: string;
}

/**
 * Ordinal not found error response
 */
export interface OrdinalNotFoundResponse {
  error: 'Ordinal not found';
  requestId: string;
  timestamp: string;
  details: {
    ordinalId: string;
    upstreamStatus: number;
  };
}

/**
 * Ordinal fetch error response
 */
export interface OrdinalFetchErrorResponse {
  error: string;
  requestId: string;
  timestamp: string;
  details: {
    ordinalId: string;
    upstreamStatus?: number;
    message: string;
  };
}

// ============================================================================
// SHARED TYPES
// ============================================================================

/**
 * Base API response structure
 */
export interface BaseApiResponse {
  success: boolean;
  requestId: string;
  timestamp: string;
}

/**
 * Base error response structure
 */
export interface BaseErrorResponse {
  error: string;
  requestId: string;
  timestamp: string;
  details?: Record<string, any>;
}

/**
 * Request context with common fields
 */
export interface RequestContext {
  requestId: string;
  timestamp: string;
  userAgent?: string;
  ip?: string;
}

/**
 * HTTP status codes used in the API
 */
export type HttpStatus = 
  | 200 // OK
  | 201 // Created
  | 400 // Bad Request
  | 401 // Unauthorized
  | 403 // Forbidden
  | 404 // Not Found
  | 422 // Unprocessable Entity
  | 429 // Too Many Requests
  | 500 // Internal Server Error
  | 502 // Bad Gateway
  | 503; // Service Unavailable

/**
 * API response wrapper type
 */
export type ApiResponse<T = any> = 
  | { success: true; data: T; requestId: string; timestamp: string }
  | { success: false; error: string; requestId: string; timestamp: string; details?: Record<string, any> };

/**
 * Environment configuration
 */
export interface EnvironmentConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT?: string;
  HOST?: string;
  ORDINALS_API_BASE?: string;
  LOG_LEVEL?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Default HTTP status codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * Default content types
 */
export const CONTENT_TYPES = {
  JSON: 'application/json',
  TEXT: 'text/plain',
  HTML: 'text/html',
  XML: 'application/xml',
  FORM: 'application/x-www-form-urlencoded',
  MULTIPART: 'multipart/form-data',
  OCTET_STREAM: 'application/octet-stream',
} as const;

/**
 * Default cache control headers
 */
export const CACHE_CONTROL = {
  NO_CACHE: 'no-cache',
  NO_STORE: 'no-store',
  PUBLIC: 'public',
  PRIVATE: 'private',
  MAX_AGE_1_HOUR: 'public, max-age=3600',
  MAX_AGE_1_DAY: 'public, max-age=86400',
  MAX_AGE_1_WEEK: 'public, max-age=604800',
} as const;

// ============================================================================
// VALIDATED TYPES FOR BATTLE SYSTEM
// ============================================================================

/**
 * Validated unit type
 */
export interface ValidatedUnit {
  id: string;
  name: string;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  speed: number;
  ordinalId: string;
}

/**
 * Validated battle request
 */
export interface ValidatedBattleRequest {
  unitA: ValidatedUnit;
  unitB: ValidatedUnit;
  rounds: Array<{
    unitAStance: 'aggressive' | 'feint' | 'defense';
    unitBStance: 'aggressive' | 'feint' | 'defense';
    unitATiming: 'miss' | 'ok' | 'good' | 'perfect';
    unitBTiming: 'miss' | 'ok' | 'good' | 'perfect';
  }>;
}
