/**
 * TypeScript types for Battle API routes
 * Provides type safety for battle resolution and game mechanics
 */

import type { 
  BattleRequest, 
  BattleResponse, 
  BattleErrorResponse,
  BattleLogEntry,
  BattleResult 
} from '../schemas/battle';
import type { Unit, BattleState, Stance, TimingGrade } from '../shared/battle-engine';

// ============================================================================
// BATTLE ROUTE TYPES
// ============================================================================

/**
 * Battle router instance type
 */
export interface BattleRouterInstance {
  post: (path: string, ...middleware: any[]) => void;
  get: (path: string, ...middleware: any[]) => void;
  put: (path: string, ...middleware: any[]) => void;
  delete: (path: string, ...middleware: any[]) => void;
  patch: (path: string, ...middleware: any[]) => void;
}

/**
 * Battle route context with request ID
 */
export interface BattleRouteContext {
  Variables: {
    requestId: string;
  };
  Bindings: {};
}

/**
 * Battle resolution request handler
 */
export interface BattleResolutionHandler {
  (c: {
    get: (key: 'requestId') => string;
    req: {
      valid: (type: 'json') => BattleRequest;
    };
    json: (data: BattleResponse | BattleErrorResponse, status?: number) => Response;
  }): Promise<Response>;
}

// ============================================================================
// BATTLE REQUEST TYPES
// ============================================================================

/**
 * Battle round data for resolution
 */
export interface BattleRoundData {
  unitAStance: Stance;
  unitBStance: Stance;
  unitATiming: TimingGrade;
  unitBTiming: TimingGrade;
}

/**
 * Validated battle round data
 */
export interface ValidatedBattleRoundData {
  unitAStance: Stance;
  unitBStance: Stance;
  unitATiming: TimingGrade;
  unitBTiming: TimingGrade;
}

// ============================================================================
// BATTLE RESPONSE TYPES
// ============================================================================

/**
 * Battle result with winner information
 */
export interface BattleResultWithWinner {
  winner: Unit | null;
  rounds: number;
  log: BattleLogEntry[];
  isComplete: boolean;
  finalState: {
    unitA: Unit;
    unitB: Unit;
  };
}

// ============================================================================
// BATTLE ENGINE INTEGRATION TYPES
// ============================================================================

/**
 * Battle engine execution parameters
 */
export interface BattleEngineParams {
  unitA: Unit;
  unitB: Unit;
  rounds: BattleRoundData[];
}

/**
 * Battle engine execution result
 */
export interface BattleEngineResult {
  winner: Unit | null;
  rounds: number;
  log: BattleLogEntry[];
  isComplete: boolean;
}

/**
 * Battle engine error
 */
export interface BattleEngineError {
  error: string;
  cause?: string;
  unitA?: Unit;
  unitB?: Unit;
  round?: number;
}

// ============================================================================
// BATTLE LOGGING TYPES
// ============================================================================

/**
 * Battle request log entry
 */
export interface BattleRequestLog {
  requestId: string;
  timestamp: string;
  unitA: {
    id: string;
    name: string;
  };
  unitB: {
    id: string;
    name: string;
  };
  rounds: number;
  userAgent?: string;
  ip?: string;
}

/**
 * Battle resolution log entry
 */
export interface BattleResolutionLog {
  requestId: string;
  timestamp: string;
  winner: {
    id: string;
    name: string;
  } | null;
  rounds: number;
  isComplete: boolean;
  responseTime: number;
}

/**
 * Battle error log entry
 */
export interface BattleErrorLog {
  requestId: string;
  timestamp: string;
  error: string;
  details?: Record<string, any>;
  unitA?: Unit;
  unitB?: Unit;
  userAgent?: string;
  ip?: string;
}

// ============================================================================
// BATTLE VALIDATION TYPES
// ============================================================================

/**
 * Battle request validation result
 */
export type BattleValidationResult = 
  | { valid: true; data: BattleRequest }
  | { valid: false; errors: string[]; field?: string };

/**
 * Unit validation result
 */
export type UnitValidationResult = 
  | { valid: true; unit: Unit }
  | { valid: false; errors: string[]; field?: string };

/**
 * Round validation result
 */
export type RoundValidationResult = 
  | { valid: true; round: ValidatedBattleRoundData }
  | { valid: false; errors: string[]; field?: string };

// ============================================================================
// BATTLE MIDDLEWARE TYPES
// ============================================================================

/**
 * Battle request validation middleware
 */
export interface BattleValidationMiddleware {
  (c: BattleRouteContext, next: () => Promise<void>): Promise<void>;
}

/**
 * Battle logging middleware
 */
export interface BattleLoggingMiddleware {
  (c: BattleRouteContext, next: () => Promise<void>): Promise<void>;
}

/**
 * Battle error handling middleware
 */
export interface BattleErrorHandlingMiddleware {
  (error: Error, c: BattleRouteContext): Response | Promise<Response>;
}

// ============================================================================
// BATTLE UTILITY TYPES
// ============================================================================

/**
 * Battle statistics
 */
export interface BattleStats {
  totalBattles: number;
  completedBattles: number;
  averageRounds: number;
  averageResponseTime: number;
  errorRate: number;
  lastBattle: string;
}

/**
 * Battle performance metrics
 */
export interface BattlePerformanceMetrics {
  requestId: string;
  startTime: number;
  endTime: number;
  responseTime: number;
  memoryUsage: number;
  cpuUsage: number;
}

/**
 * Battle configuration
 */
export interface BattleConfig {
  maxRounds: number;
  maxUnits: number;
  timeout: number;
  enableLogging: boolean;
  enableMetrics: boolean;
}

/**
 * Battle health check result
 */
export interface BattleHealthCheck {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  checks: {
    battleEngine: boolean;
    validation: boolean;
    logging: boolean;
    metrics: boolean;
  };
  details?: Record<string, any>;
}

// ============================================================================
// BATTLE EVENT TYPES
// ============================================================================

/**
 * Battle event types
 */
export type BattleEventType = 
  | 'battle_started'
  | 'round_completed'
  | 'unit_attacked'
  | 'unit_defended'
  | 'battle_ended'
  | 'battle_error';

/**
 * Battle event data
 */
export interface BattleEvent {
  type: BattleEventType;
  requestId: string;
  timestamp: string;
  data: Record<string, any>;
}

/**
 * Battle event handler
 */
export type BattleEventHandler = (event: BattleEvent) => void | Promise<void>;

// ============================================================================
// RE-EXPORTS FROM SIMPLE ROUTES
// ============================================================================

/**
 * Re-export battle resolution request from simple routes
 */
export type { 
  BattleResolutionRequest,
  BattleResolutionResponse,
  BattleErrorResponse,
  ValidatedUnit,
  ValidatedBattleRequest
} from './simple-routes';

