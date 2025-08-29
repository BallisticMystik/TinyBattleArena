/**
 * TypeScript types for API routes
 * Provides type safety for request/response handling in our battle arena API
 */

import type { Hono } from 'hono';
import type { Context } from 'hono';
import type { 
  BattleRequest, 
  BattleResponse, 
  BattleErrorResponse,
  BattleLogEntry,
  BattleResult 
} from '../schemas/battle';
import type { Unit, BattleState, Stance, TimingGrade } from '../shared/battle-engine';

// ============================================================================
// BATTLE ROUTES TYPES
// ============================================================================

/**
 * Battle router type definition
 */
export type BattleRouter = Hono<{
  Variables: {
    requestId: string;
  };
}>;

/**
 * Battle route context with validated request data
 */
export type BattleContext = Context<{
  Variables: {
    requestId: string;
  };
  Bindings: {};
}>;

/**
 * Battle resolution request handler parameters
 */
export interface BattleResolutionParams {
  requestId: string;
  requestData: BattleRequest;
}

/**
 * Battle resolution response data
 */
export interface BattleResolutionResponse {
  success: true;
  result: BattleResult;
  requestId: string;
  timestamp: string;
}

/**
 * Battle error response data
 */
export interface BattleErrorResponseData {
  error: string;
  requestId: string;
  timestamp: string;
  details: {
    message: string;
  };
}

/**
 * Battle route handler function type
 */
export type BattleRouteHandler = (
  c: BattleContext
) => Promise<Response>;

// ============================================================================
// ORDINALS ROUTES TYPES
// ============================================================================

/**
 * Ordinals router type definition
 */
export type OrdinalsRouter = Hono<{
  Variables: {
    requestId: string;
  };
}>;

/**
 * Ordinals route context with validated parameters
 */
export type OrdinalsContext = Context<{
  Variables: {
    requestId: string;
  };
  Bindings: {};
}>;

/**
 * Ordinal ID parameter validation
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

/**
 * Ordinal route handler function type
 */
export type OrdinalRouteHandler = (
  c: OrdinalsContext
) => Promise<Response>;

// ============================================================================
// SHARED ROUTE TYPES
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
 * Request ID middleware context
 */
export interface RequestIdContext {
  requestId: string;
}

/**
 * API route configuration
 */
export interface RouteConfig {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  handler: (c: Context) => Promise<Response>;
  validation?: {
    body?: any;
    params?: any;
    query?: any;
  };
  middleware?: Array<(c: Context, next: () => Promise<void>) => Promise<void>>;
}

/**
 * Route registration function type
 */
export type RouteRegistration = (router: Hono) => void;

// ============================================================================
// VALIDATION TYPES
// ============================================================================

/**
 * Zod validation result type
 */
export interface ValidationResult<T> {
  success: true;
  data: T;
} | {
  success: false;
  errors: string[];
};

/**
 * Request validation context
 */
export interface ValidationContext {
  body?: any;
  params?: any;
  query?: any;
  headers?: Record<string, string>;
}

// ============================================================================
// LOGGING TYPES
// ============================================================================

/**
 * Request logging data
 */
export interface RequestLogData {
  requestId: string;
  method: string;
  path: string;
  timestamp: string;
  userAgent?: string;
  ip?: string;
}

/**
 * Response logging data
 */
export interface ResponseLogData {
  requestId: string;
  statusCode: number;
  responseTime: number;
  timestamp: string;
}

/**
 * Error logging data
 */
export interface ErrorLogData {
  requestId: string;
  error: Error | string;
  context?: Record<string, any>;
  timestamp: string;
}

// ============================================================================
// MIDDLEWARE TYPES
// ============================================================================

/**
 * Middleware function type
 */
export type Middleware = (
  c: Context,
  next: () => Promise<void>
) => Promise<void>;

/**
 * Request ID middleware type
 */
export type RequestIdMiddleware = (
  c: Context,
  next: () => Promise<void>
) => Promise<void>;

/**
 * Validation middleware type
 */
export type ValidationMiddleware = (
  c: Context,
  next: () => Promise<void>
) => Promise<void>;

/**
 * Error handling middleware type
 */
export type ErrorHandlingMiddleware = (
  error: Error,
  c: Context
) => Response | Promise<Response>;

// ============================================================================
// UTILITY TYPES
// ============================================================================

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
 * Pagination parameters
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

/**
 * Pagination response metadata
 */
export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/**
 * Paginated response type
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMetadata;
  requestId: string;
  timestamp: string;
}

// ============================================================================
// ENVIRONMENT TYPES
// ============================================================================

/**
 * Environment variables used by routes
 */
export interface RouteEnvironment {
  ORDINALS_API_BASE?: string;
  NODE_ENV?: 'development' | 'production' | 'test';
  PORT?: string;
  HOST?: string;
}

/**
 * Route configuration from environment
 */
export interface RouteConfigFromEnv {
  ordinalsApiBase: string;
  isDevelopment: boolean;
  isProduction: boolean;
  isTest: boolean;
}

// ============================================================================
// EXPORT ALL TYPES
// ============================================================================

export type {
  // Battle types
  BattleRouter,
  BattleContext,
  BattleResolutionParams,
  BattleResolutionResponse,
  BattleErrorResponseData,
  BattleRouteHandler,
  
  // Ordinals types
  OrdinalsRouter,
  OrdinalsContext,
  OrdinalIdParam,
  OrdinalAssetMetadata,
  OrdinalNotFoundResponse,
  OrdinalFetchErrorResponse,
  OrdinalRouteHandler,
  
  // Shared types
  BaseApiResponse,
  BaseErrorResponse,
  RequestIdContext,
  RouteConfig,
  RouteRegistration,
  
  // Validation types
  ValidationResult,
  ValidationContext,
  
  // Logging types
  RequestLogData,
  ResponseLogData,
  ErrorLogData,
  
  // Middleware types
  Middleware,
  RequestIdMiddleware,
  ValidationMiddleware,
  ErrorHandlingMiddleware,
  
  // Utility types
  HttpStatus,
  ApiResponse,
  PaginationParams,
  PaginationMetadata,
  PaginatedResponse,
  
  // Environment types
  RouteEnvironment,
  RouteConfigFromEnv
};
