/**
 * TypeScript types for Ordinals API integration
 * Provides type safety for Bitcoin Ordinal asset handling
 */

import type { z } from 'zod';

// ============================================================================
// ORDINAL ID VALIDATION TYPES
// ============================================================================

/**
 * Ordinal ID format validation
 * Ordinal IDs are hex strings ending with 'i' + index
 */
export interface OrdinalIdValidation {
  id: string;
}

/**
 * Zod schema for Ordinal ID validation
 */
export type OrdinalIdSchema = z.ZodObject<{
  id: z.ZodString;
}>;

/**
 * Validated Ordinal ID parameter
 */
export interface ValidatedOrdinalId {
  id: string;
}

// ============================================================================
// ORDINAL ASSET TYPES
// ============================================================================

/**
 * Ordinal asset metadata from upstream API
 */
export interface OrdinalAsset {
  id: string;
  content_type: string;
  content_length: number;
  genesis_address: string;
  genesis_block_height: number;
  genesis_block_hash: string;
  genesis_tx_id: string;
  genesis_fee: string;
  genesis_timestamp: number;
  tx_id: string;
  location: string;
  output: string;
  value: string;
  offset: string;
}

/**
 * Ordinal asset content response
 */
export interface OrdinalAssetContent {
  data: ArrayBuffer;
  contentType: string;
  contentLength: number;
  ordinalId: string;
}

/**
 * Ordinal asset cache metadata
 */
export interface OrdinalAssetCache {
  ordinalId: string;
  contentType: string;
  size: number;
  lastAccessed: string;
  etag?: string;
}

// ============================================================================
// UPSTREAM API TYPES
// ============================================================================

/**
 * Open Ordinal API configuration
 */
export interface OpenOrdinalApiConfig {
  baseUrl: string;
  timeout: number;
  userAgent: string;
  maxRetries: number;
}

/**
 * Upstream API response metadata
 */
export interface UpstreamApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  contentType: string;
  contentLength: number;
}

/**
 * Upstream API error response
 */
export interface UpstreamApiError {
  status: number;
  statusText: string;
  message: string;
  ordinalId: string;
}

// ============================================================================
// ROUTE HANDLER TYPES
// ============================================================================

/**
 * Ordinal fetch handler parameters
 */
export interface OrdinalFetchParams {
  ordinalId: string;
  requestId: string;
  userAgent?: string;
  acceptHeaders?: string[];
}

/**
 * Ordinal fetch result
 */
export interface OrdinalFetchResult {
  success: true;
  data: ArrayBuffer;
  contentType: string;
  contentLength: number;
  ordinalId: string;
  requestId: string;
} | {
  success: false;
  error: string;
  statusCode: number;
  ordinalId: string;
  requestId: string;
  details?: Record<string, any>;
};

/**
 * Ordinal route handler context
 */
export interface OrdinalHandlerContext {
  requestId: string;
  ordinalId: string;
  userAgent?: string;
  ip?: string;
}

// ============================================================================
// ERROR RESPONSE TYPES
// ============================================================================

/**
 * Ordinal not found error
 */
export interface OrdinalNotFoundError {
  error: 'Ordinal not found';
  requestId: string;
  timestamp: string;
  details: {
    ordinalId: string;
    upstreamStatus: 404;
    message: 'The requested Ordinal asset was not found';
  };
}

/**
 * Ordinal fetch error
 */
export interface OrdinalFetchError {
  error: 'Failed to fetch Ordinal asset';
  requestId: string;
  timestamp: string;
  details: {
    ordinalId: string;
    upstreamStatus: number;
    message: string;
  };
}

/**
 * Ordinal validation error
 */
export interface OrdinalValidationError {
  error: 'Invalid Ordinal ID format';
  requestId: string;
  timestamp: string;
  details: {
    ordinalId: string;
    message: 'Invalid Ordinal ID format - must be hex string ending with i + index';
  };
}

/**
 * Ordinal internal error
 */
export interface OrdinalInternalError {
  error: 'Internal server error';
  requestId: string;
  timestamp: string;
  details: {
    ordinalId: string;
    message: 'Failed to fetch from upstream API';
    cause?: string;
  };
}

// ============================================================================
// CACHE TYPES
// ============================================================================

/**
 * Ordinal asset cache entry
 */
export interface OrdinalCacheEntry {
  ordinalId: string;
  data: ArrayBuffer;
  contentType: string;
  contentLength: number;
  timestamp: string;
  etag?: string;
  expiresAt: string;
}

/**
 * Cache configuration
 */
export interface OrdinalCacheConfig {
  maxAge: number; // seconds
  maxSize: number; // bytes
  cleanupInterval: number; // milliseconds
}

/**
 * Cache statistics
 */
export interface OrdinalCacheStats {
  hits: number;
  misses: number;
  size: number;
  entries: number;
  lastCleanup: string;
}

// ============================================================================
// LOGGING TYPES
// ============================================================================

/**
 * Ordinal fetch log entry
 */
export interface OrdinalFetchLog {
  requestId: string;
  ordinalId: string;
  timestamp: string;
  statusCode: number;
  responseTime: number;
  contentLength: number;
  contentType: string;
  userAgent?: string;
  ip?: string;
  cacheHit: boolean;
}

/**
 * Ordinal error log entry
 */
export interface OrdinalErrorLog {
  requestId: string;
  ordinalId: string;
  timestamp: string;
  error: string;
  statusCode?: number;
  details?: Record<string, any>;
  userAgent?: string;
  ip?: string;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/**
 * Ordinal ID parsing result
 */
export interface OrdinalIdParseResult {
  valid: true;
  hexPart: string;
  index: number;
  fullId: string;
} | {
  valid: false;
  error: string;
  input: string;
};

/**
 * Ordinal asset type detection
 */
export type OrdinalAssetType = 
  | 'image'
  | 'video'
  | 'audio'
  | 'text'
  | 'application'
  | 'unknown';

/**
 * Ordinal asset type info
 */
export interface OrdinalAssetTypeInfo {
  type: OrdinalAssetType;
  subtype: string;
  extension?: string;
  isSupported: boolean;
}

/**
 * Ordinal metadata for display
 */
export interface OrdinalMetadata {
  id: string;
  type: OrdinalAssetType;
  contentType: string;
  size: number;
  genesisBlock: number;
  genesisTimestamp: number;
  genesisAddress: string;
  value: string;
}

// ============================================================================
// EXPORT ALL TYPES
// ============================================================================

export type {
  // Validation types
  OrdinalIdValidation,
  OrdinalIdSchema,
  ValidatedOrdinalId,
  
  // Asset types
  OrdinalAsset,
  OrdinalAssetContent,
  OrdinalAssetCache,
  
  // Upstream API types
  OpenOrdinalApiConfig,
  UpstreamApiResponse,
  UpstreamApiError,
  
  // Route handler types
  OrdinalFetchParams,
  OrdinalFetchResult,
  OrdinalHandlerContext,
  
  // Error response types
  OrdinalNotFoundError,
  OrdinalFetchError,
  OrdinalValidationError,
  OrdinalInternalError,
  
  // Cache types
  OrdinalCacheEntry,
  OrdinalCacheConfig,
  OrdinalCacheStats,
  
  // Logging types
  OrdinalFetchLog,
  OrdinalErrorLog,
  
  // Utility types
  OrdinalIdParseResult,
  OrdinalAssetType,
  OrdinalAssetTypeInfo,
  OrdinalMetadata
};
