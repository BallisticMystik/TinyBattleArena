/**
 * TypeScript types index for TinyBattleArenaPro
 * Central export point for all route and API types
 */

// ============================================================================
// ROUTE TYPES
// ============================================================================

export * from './routes';
export * from './battle';
export * from './ordinals';

// ============================================================================
// SCHEMA TYPES
// ============================================================================

export type {
  BattleRequest,
  BattleResponse,
  BattleErrorResponse,
  BattleLogEntry,
  BattleResult
} from '../schemas/battle';

// ============================================================================
// SHARED TYPES
// ============================================================================

export type {
  Unit,
  BattleState,
  Stance,
  TimingGrade,
  BattleLogEntry as EngineBattleLogEntry,
  BattleResult as EngineBattleResult
} from '../shared/battle-engine';

// ============================================================================
// COMMON UTILITY TYPES
// ============================================================================

/**
 * Generic API response wrapper
 */
export type ApiResponse<T = any> = 
  | { success: true; data: T; requestId: string; timestamp: string }
  | { success: false; error: string; requestId: string; timestamp: string; details?: Record<string, any> };

/**
 * Generic error response
 */
export interface ErrorResponse {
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
 * HTTP method types
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

/**
 * HTTP status codes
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
 * Environment configuration
 */
export interface EnvironmentConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT?: string;
  HOST?: string;
  ORDINALS_API_BASE?: string;
  LOG_LEVEL?: string;
}

/**
 * Application configuration
 */
export interface AppConfig {
  name: string;
  version: string;
  description: string;
  environment: EnvironmentConfig;
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Type guard for successful API responses
 */
export function isSuccessResponse<T>(response: ApiResponse<T>): response is { success: true; data: T; requestId: string; timestamp: string } {
  return response.success === true;
}

/**
 * Type guard for error API responses
 */
export function isErrorResponse(response: ApiResponse): response is { success: false; error: string; requestId: string; timestamp: string; details?: Record<string, any> } {
  return response.success === false;
}

/**
 * Type guard for valid HTTP status codes
 */
export function isValidHttpStatus(status: number): status is HttpStatus {
  return [200, 201, 400, 401, 403, 404, 422, 429, 500, 502, 503].includes(status);
}

/**
 * Type guard for valid HTTP methods
 */
export function isValidHttpMethod(method: string): method is HttpMethod {
  return ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'].includes(method.toUpperCase());
}

// ============================================================================
// TYPE UTILITIES
// ============================================================================

/**
 * Extract the data type from an ApiResponse
 */
export type ApiResponseData<T> = T extends ApiResponse<infer U> ? U : never;

/**
 * Extract the error type from an ApiResponse
 */
export type ApiResponseError<T> = T extends { success: false; error: infer U } ? U : never;

/**
 * Make all properties optional except specified ones
 */
export type PartialExcept<T, K extends keyof T> = Partial<T> & Pick<T, K>;

/**
 * Make all properties required except specified ones
 */
export type RequiredExcept<T, K extends keyof T> = Required<T> & Partial<Pick<T, K>>;

/**
 * Deep partial type
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Deep required type
 */
export type DeepRequired<T> = {
  [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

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
 * Default HTTP methods
 */
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
  PATCH: 'PATCH',
  HEAD: 'HEAD',
  OPTIONS: 'OPTIONS',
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
