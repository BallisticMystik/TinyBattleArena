/**
 * Pure Battle Engine Module
 * 
 * Implements the core battle mechanics as pure functions following our development rules.
 * Based on ARCHITECTURE.mdc specifications.
 */

// Types for battle mechanics
export type Stance = 'aggressive' | 'feint' | 'defense';
export type TimingGrade = 'miss' | 'ok' | 'good' | 'perfect';

export interface Unit {
  id: string;
  name: string;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  speed: number;
  ordinalId: string;
}

export interface BattleState {
  unitA: Unit;
  unitB: Unit;
  round: number;
  log: BattleLogEntry[];
}

export interface BattleLogEntry {
  round: number;
  unitA_dmg: number;
  unitB_dmg: number;
  unitA_hp: number;
  unitB_hp: number;
  unitA_stance: Stance;
  unitB_stance: Stance;
  unitA_timing: TimingGrade;
  unitB_timing: TimingGrade;
}

export interface BattleResult {
  winner: Unit | null;
  rounds: number;
  log: BattleLogEntry[];
  isComplete: boolean;
}

/**
 * Calculate timing grade based on time difference from target
 * @param timeDiff - Difference in milliseconds from target time (1000ms)
 * @returns Timing grade
 */
export function calculateTimingGrade(timeDiff: number): TimingGrade {
  const absDiff = Math.abs(timeDiff);
  
  if (absDiff <= 50) return 'perfect';
  if (absDiff <= 150) return 'good';
  if (absDiff <= 300) return 'ok';
  return 'miss';
}

/**
 * Get timing multiplier for damage calculation
 * @param grade - Timing grade
 * @returns Damage multiplier
 */
export function getTimingMultiplier(grade: TimingGrade): number {
  switch (grade) {
    case 'perfect': return 1.5;
    case 'good': return 1.2;
    case 'ok': return 1.0;
    case 'miss': return 0.5;
    default: return 1.0;
  }
}

/**
 * Get stance advantage multiplier
 * @param attackerStance - Attacker's stance
 * @param defenderStance - Defender's stance
 * @returns Stance advantage multiplier
 */
export function getStanceAdvantage(attackerStance: Stance, defenderStance: Stance): number {
  // Stance interplay: Aggressive beats Feint, Feint beats Defense, Defense beats Aggressive
  if (attackerStance === 'aggressive' && defenderStance === 'feint') {
    return 1.2;
  } else if (attackerStance === 'feint' && defenderStance === 'defense') {
    return 1.2;
  } else if (attackerStance === 'defense' && defenderStance === 'aggressive') {
    return 1.2;
  }
  return 1.0;
}

/**
 * Calculate damage dealt by attacker to defender
 * @param attacker - Attacking unit
 * @param defender - Defending unit
 * @param attackerStance - Attacker's stance
 * @param defenderStance - Defender's stance
 * @param timingGrade - Attacker's timing grade
 * @returns Calculated damage
 */
export function calculateDamage(
  attacker: Unit,
  defender: Unit,
  attackerStance: Stance,
  defenderStance: Stance,
  timingGrade: TimingGrade
): number {
  // Base damage calculation
  let damage = attacker.attack - defender.defense;
  
  // Apply stance advantage
  const stanceMultiplier = getStanceAdvantage(attackerStance, defenderStance);
  damage *= stanceMultiplier;
  
  // Apply timing multiplier
  const timingMultiplier = getTimingMultiplier(timingGrade);
  damage *= timingMultiplier;
  
  // Floor the damage and ensure minimum of 1 only if damage would be 0 or negative
  const flooredDamage = Math.floor(damage);
  return Math.max(flooredDamage, 1);
}

/**
 * Apply damage to a unit
 * @param unit - Unit to damage
 * @param damage - Amount of damage to apply
 * @returns Updated unit with new health
 */
export function applyDamage(unit: Unit, damage: number): Unit {
  const newHealth = Math.max(unit.health - damage, 0);
  return {
    ...unit,
    health: newHealth
  };
}

/**
 * Check if a unit is alive
 * @param unit - Unit to check
 * @returns True if unit has health > 0
 */
export function isUnitAlive(unit: Unit): boolean {
  return unit.health > 0;
}

/**
 * Resolve a single round of battle
 * @param unitA - First unit
 * @param unitB - Second unit
 * @param unitAStance - Unit A's stance
 * @param unitBStance - Unit B's stance
 * @param unitATiming - Unit A's timing grade
 * @param unitBTiming - Unit B's timing grade
 * @param round - Current round number
 * @returns Battle state after round resolution
 */
export function resolveRound(
  unitA: Unit,
  unitB: Unit,
  unitAStance: Stance,
  unitBStance: Stance,
  unitATiming: TimingGrade,
  unitBTiming: TimingGrade,
  round: number
): { unitA: Unit; unitB: Unit; logEntry: BattleLogEntry } {
  // Calculate damage for both units
  const damageAtoB = calculateDamage(unitA, unitB, unitAStance, unitBStance, unitATiming);
  const damageBtoA = calculateDamage(unitB, unitA, unitBStance, unitAStance, unitBTiming);
  
  // Apply damage
  const updatedUnitB = applyDamage(unitB, damageAtoB);
  const updatedUnitA = applyDamage(unitA, damageBtoA);
  
  // Create log entry
  const logEntry: BattleLogEntry = {
    round,
    unitA_dmg: damageBtoA,
    unitB_dmg: damageAtoB,
    unitA_hp: updatedUnitA.health,
    unitB_hp: updatedUnitB.health,
    unitA_stance: unitAStance,
    unitB_stance: unitBStance,
    unitA_timing: unitATiming,
    unitB_timing: unitBTiming
  };
  
  return {
    unitA: updatedUnitA,
    unitB: updatedUnitB,
    logEntry
  };
}

/**
 * Check if battle is complete
 * @param unitA - First unit
 * @param unitB - Second unit
 * @returns True if one or both units are dead
 */
export function isBattleComplete(unitA: Unit, unitB: Unit): boolean {
  return !isUnitAlive(unitA) || !isUnitAlive(unitB);
}

/**
 * Get the winner of the battle
 * @param unitA - First unit
 * @param unitB - Second unit
 * @returns Winner unit or null if both dead or both alive
 */
export function getWinner(unitA: Unit, unitB: Unit): Unit | null {
  if (isUnitAlive(unitA) && !isUnitAlive(unitB)) {
    return unitA;
  } else if (isUnitAlive(unitB) && !isUnitAlive(unitA)) {
    return unitB;
  }
  return null; // Both dead or both alive (shouldn't happen in normal flow)
}

/**
 * Execute a complete battle between two units
 * @param unitA - First unit
 * @param unitB - Second unit
 * @param rounds - Array of round data with stances and timing
 * @returns Complete battle result
 */
export function executeBattle(
  unitA: Unit,
  unitB: Unit,
  rounds: Array<{
    unitAStance: Stance;
    unitBStance: Stance;
    unitATiming: TimingGrade;
    unitBTiming: TimingGrade;
  }>
): BattleResult {
  let currentUnitA = { ...unitA };
  let currentUnitB = { ...unitB };
  const log: BattleLogEntry[] = [];
  
  for (let i = 0; i < rounds.length; i++) {
    const round = i + 1;
    const roundData = rounds[i];
    
    // Resolve the round
    const result = resolveRound(
      currentUnitA,
      currentUnitB,
      roundData.unitAStance,
      roundData.unitBStance,
      roundData.unitATiming,
      roundData.unitBTiming,
      round
    );
    
    // Update units
    currentUnitA = result.unitA;
    currentUnitB = result.unitB;
    log.push(result.logEntry);
    
    // Check if battle is complete
    if (isBattleComplete(currentUnitA, currentUnitB)) {
      break;
    }
  }
  
  const winner = getWinner(currentUnitA, currentUnitB);
  const isComplete = isBattleComplete(currentUnitA, currentUnitB);
  
  return {
    winner,
    rounds: log.length,
    log,
    isComplete
  };
}
