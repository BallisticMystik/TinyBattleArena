import { z } from 'zod';
import type { Stance, TimingGrade } from '../shared/battle-engine';

/**
 * Zod schemas for battle API validation
 * Following our development rules for input validation
 */

// Unit schema for battle requests
export const UnitSchema = z.object({
  id: z.string().min(1, 'Unit ID is required'),
  name: z.string().min(1, 'Unit name is required').max(50, 'Unit name too long'),
  health: z.number().int().min(1, 'Health must be at least 1').max(1000, 'Health too high'),
  maxHealth: z.number().int().min(1, 'Max health must be at least 1').max(1000, 'Max health too high'),
  attack: z.number().int().min(0, 'Attack must be non-negative').max(100, 'Attack too high'),
  defense: z.number().int().min(0, 'Defense must be non-negative').max(100, 'Defense too high'),
  speed: z.number().int().min(1, 'Speed must be at least 1').max(10, 'Speed too high'),
  ordinalId: z.string().min(1, 'Ordinal ID is required')
}).refine((data: any) => data.health <= data.maxHealth, {
  message: 'Current health cannot exceed max health',
  path: ['health']
});

// Round data schema
export const RoundDataSchema = z.object({
  unitAStance: z.enum(['aggressive', 'feint', 'defense']),
  unitBStance: z.enum(['aggressive', 'feint', 'defense']),
  unitATiming: z.enum(['miss', 'ok', 'good', 'perfect']),
  unitBTiming: z.enum(['miss', 'ok', 'good', 'perfect'])
});

// Battle request schema
export const BattleRequestSchema = z.object({
  unitA: UnitSchema,
  unitB: UnitSchema,
  rounds: z.array(RoundDataSchema)
    .min(1, 'At least one round is required')
    .max(50, 'Too many rounds (max 50)')
}).refine(data => data.unitA.id !== data.unitB.id, {
  message: 'Unit A and Unit B must have different IDs',
  path: ['unitB', 'id']
});

// Battle log entry schema (for response)
export const BattleLogEntrySchema = z.object({
  round: z.number().int().min(1),
  unitA_dmg: z.number().int().min(0),
  unitB_dmg: z.number().int().min(0),
  unitA_hp: z.number().int().min(0),
  unitB_hp: z.number().int().min(0),
  unitA_stance: z.enum(['aggressive', 'feint', 'defense'] as const),
  unitB_stance: z.enum(['aggressive', 'feint', 'defense'] as const),
  unitA_timing: z.enum(['miss', 'ok', 'good', 'perfect'] as const),
  unitB_timing: z.enum(['miss', 'ok', 'good', 'perfect'] as const)
});

// Battle result schema (for response)
export const BattleResultSchema = z.object({
  winner: UnitSchema.nullable(),
  rounds: z.number().int().min(0),
  log: z.array(BattleLogEntrySchema),
  isComplete: z.boolean()
});

// Battle response schema
export const BattleResponseSchema = z.object({
  success: z.boolean(),
  result: BattleResultSchema,
  requestId: z.string(),
  timestamp: z.string().datetime()
});

// Error response schema
export const BattleErrorResponseSchema = z.object({
  error: z.string(),
  requestId: z.string(),
  timestamp: z.string().datetime(),
  details: z.object({
    validationErrors: z.array(z.string()).optional(),
    message: z.string().optional()
  }).optional()
});

// Type exports for TypeScript
export type BattleRequest = z.infer<typeof BattleRequestSchema>;
export type BattleResponse = z.infer<typeof BattleResponseSchema>;
export type BattleErrorResponse = z.infer<typeof BattleErrorResponseSchema>;
export type BattleLogEntry = z.infer<typeof BattleLogEntrySchema>;
export type BattleResult = z.infer<typeof BattleResultSchema>;
