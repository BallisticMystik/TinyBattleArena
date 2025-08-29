import { describe, it, expect } from 'bun:test';
import {
  calculateTimingGrade,
  getTimingMultiplier,
  getStanceAdvantage,
  calculateDamage,
  applyDamage,
  isUnitAlive,
  resolveRound,
  isBattleComplete,
  getWinner,
  executeBattle,
  type Unit,
  type Stance,
  type TimingGrade
} from '../src/shared/battle-engine';

describe('Battle Engine - Pure Functions', () => {
  // Test data
  const testUnitA: Unit = {
    id: 'unit-a',
    name: 'Viking A',
    health: 30,
    maxHealth: 30,
    attack: 10,
    defense: 2,
    speed: 5,
    ordinalId: 'viking-a-ordinal'
  };

  const testUnitB: Unit = {
    id: 'unit-b',
    name: 'Viking B',
    health: 25,
    maxHealth: 25,
    attack: 8,
    defense: 1,
    speed: 3,
    ordinalId: 'viking-b-ordinal'
  };

  describe('Timing Grade Calculation', () => {
    it('should return perfect for very accurate timing', () => {
      expect(calculateTimingGrade(0)).toBe('perfect');
      expect(calculateTimingGrade(25)).toBe('perfect');
      expect(calculateTimingGrade(-25)).toBe('perfect');
    });

    it('should return good for moderately accurate timing', () => {
      expect(calculateTimingGrade(75)).toBe('good');
      expect(calculateTimingGrade(-75)).toBe('good');
      expect(calculateTimingGrade(150)).toBe('good');
    });

    it('should return ok for somewhat accurate timing', () => {
      expect(calculateTimingGrade(200)).toBe('ok');
      expect(calculateTimingGrade(-200)).toBe('ok');
      expect(calculateTimingGrade(300)).toBe('ok');
    });

    it('should return miss for poor timing', () => {
      expect(calculateTimingGrade(350)).toBe('miss');
      expect(calculateTimingGrade(-350)).toBe('miss');
      expect(calculateTimingGrade(1000)).toBe('miss');
    });
  });

  describe('Timing Multipliers', () => {
    it('should return correct multipliers for each grade', () => {
      expect(getTimingMultiplier('perfect')).toBe(1.5);
      expect(getTimingMultiplier('good')).toBe(1.2);
      expect(getTimingMultiplier('ok')).toBe(1.0);
      expect(getTimingMultiplier('miss')).toBe(0.5);
    });
  });

  describe('Stance Advantages', () => {
    it('should return 1.2 for advantageous stances', () => {
      expect(getStanceAdvantage('aggressive', 'feint')).toBe(1.2);
      expect(getStanceAdvantage('feint', 'defense')).toBe(1.2);
      expect(getStanceAdvantage('defense', 'aggressive')).toBe(1.2);
    });

    it('should return 1.0 for neutral stances', () => {
      expect(getStanceAdvantage('aggressive', 'aggressive')).toBe(1.0);
      expect(getStanceAdvantage('aggressive', 'defense')).toBe(1.0);
      expect(getStanceAdvantage('feint', 'aggressive')).toBe(1.0);
      expect(getStanceAdvantage('feint', 'feint')).toBe(1.0);
      expect(getStanceAdvantage('defense', 'feint')).toBe(1.0);
      expect(getStanceAdvantage('defense', 'defense')).toBe(1.0);
    });
  });

  describe('Damage Calculation', () => {
    it('should calculate base damage correctly', () => {
      const damage = calculateDamage(
        testUnitA,
        testUnitB,
        'aggressive',
        'aggressive',
        'ok'
      );
      // Base: 10 - 1 = 9, stance: 1.0, timing: 1.0 = 9
      expect(damage).toBe(9);
    });

    it('should apply stance advantage correctly', () => {
      const damage = calculateDamage(
        testUnitA,
        testUnitB,
        'aggressive',
        'feint',
        'ok'
      );
      // Base: 10 - 1 = 9, stance: 1.2, timing: 1.0 = 10.8 -> 10
      expect(damage).toBe(10);
    });

    it('should apply timing multiplier correctly', () => {
      const damage = calculateDamage(
        testUnitA,
        testUnitB,
        'aggressive',
        'aggressive',
        'perfect'
      );
      // Base: 10 - 1 = 9, stance: 1.0, timing: 1.5 = 13.5 -> 13
      expect(damage).toBe(13);
    });

    it('should combine stance and timing multipliers', () => {
      const damage = calculateDamage(
        testUnitA,
        testUnitB,
        'aggressive',
        'feint',
        'perfect'
      );
      // Base: 10 - 1 = 9, stance: 1.2, timing: 1.5 = 16.2 -> 16
      expect(damage).toBe(16);
    });

    it('should ensure minimum damage of 1', () => {
      const weakUnit: Unit = {
        ...testUnitA,
        attack: 1,
        defense: 5
      };
      const damage = calculateDamage(
        weakUnit,
        testUnitB,
        'aggressive',
        'aggressive',
        'miss'
      );
      // Base: 1 - 1 = 0, but minimum is 1, stance: 1.0, timing: 0.5 = 0.5 -> 1
      expect(damage).toBe(1);
    });

    it('should handle miss timing correctly', () => {
      const damage = calculateDamage(
        testUnitA,
        testUnitB,
        'aggressive',
        'aggressive',
        'miss'
      );
      // Base: 10 - 1 = 9, stance: 1.0, timing: 0.5 = 4.5 -> 4
      expect(damage).toBe(4);
    });
  });

  describe('Damage Application', () => {
    it('should reduce health by damage amount', () => {
      const damagedUnit = applyDamage(testUnitA, 5);
      expect(damagedUnit.health).toBe(25);
      expect(damagedUnit.maxHealth).toBe(30); // maxHealth unchanged
    });

    it('should not reduce health below 0', () => {
      const damagedUnit = applyDamage(testUnitA, 50);
      expect(damagedUnit.health).toBe(0);
    });

    it('should return new unit object (immutable)', () => {
      const damagedUnit = applyDamage(testUnitA, 5);
      expect(damagedUnit).not.toBe(testUnitA);
      expect(testUnitA.health).toBe(30); // original unchanged
    });
  });

  describe('Unit Status', () => {
    it('should return true for alive units', () => {
      expect(isUnitAlive(testUnitA)).toBe(true);
    });

    it('should return false for dead units', () => {
      const deadUnit = { ...testUnitA, health: 0 };
      expect(isUnitAlive(deadUnit)).toBe(false);
    });
  });

  describe('Round Resolution', () => {
    it('should resolve a round correctly', () => {
      const result = resolveRound(
        testUnitA,
        testUnitB,
        'aggressive',
        'defense',
        'good',
        'ok',
        1
      );

      // Unit A damage to B: 10 - 1 = 9, stance: 1.0, timing: 1.2 = 10.8 -> 10
      // Unit B damage to A: 8 - 2 = 6, stance: 1.0, timing: 1.0 = 6
      expect(result.unitA.health).toBe(24); // 30 - 6
      expect(result.unitB.health).toBe(15); // 25 - 10
      expect(result.logEntry.round).toBe(1);
      expect(result.logEntry.unitA_dmg).toBe(6);
      expect(result.logEntry.unitB_dmg).toBe(10);
      expect(result.logEntry.unitA_stance).toBe('aggressive');
      expect(result.logEntry.unitB_stance).toBe('defense');
      expect(result.logEntry.unitA_timing).toBe('good');
      expect(result.logEntry.unitB_timing).toBe('ok');
    });

    it('should handle units with different stats', () => {
      const strongUnit: Unit = {
        ...testUnitA,
        attack: 15,
        defense: 5
      };
      const weakUnit: Unit = {
        ...testUnitB,
        attack: 5,
        defense: 0
      };

      const result = resolveRound(
        strongUnit,
        weakUnit,
        'aggressive',
        'aggressive',
        'ok',
        'ok',
        1
      );

      // Strong unit damage: 15 - 0 = 15, stance: 1.0, timing: 1.0 = 15
      // Weak unit damage: 5 - 5 = 0, but minimum is 1, stance: 1.0, timing: 1.0 = 1
      expect(result.unitA.health).toBe(29); // 30 - 1
      expect(result.unitB.health).toBe(10); // 25 - 15
    });
  });

  describe('Battle Completion', () => {
    it('should return true when one unit is dead', () => {
      const deadUnit = { ...testUnitA, health: 0 };
      expect(isBattleComplete(deadUnit, testUnitB)).toBe(true);
      expect(isBattleComplete(testUnitA, deadUnit)).toBe(true);
    });

    it('should return true when both units are dead', () => {
      const deadUnitA = { ...testUnitA, health: 0 };
      const deadUnitB = { ...testUnitB, health: 0 };
      expect(isBattleComplete(deadUnitA, deadUnitB)).toBe(true);
    });

    it('should return false when both units are alive', () => {
      expect(isBattleComplete(testUnitA, testUnitB)).toBe(false);
    });
  });

  describe('Winner Determination', () => {
    it('should return unit A when only unit B is dead', () => {
      const deadUnitB = { ...testUnitB, health: 0 };
      const winner = getWinner(testUnitA, deadUnitB);
      expect(winner).toBe(testUnitA);
    });

    it('should return unit B when only unit A is dead', () => {
      const deadUnitA = { ...testUnitA, health: 0 };
      const winner = getWinner(deadUnitA, testUnitB);
      expect(winner).toBe(testUnitB);
    });

    it('should return null when both units are alive', () => {
      const winner = getWinner(testUnitA, testUnitB);
      expect(winner).toBe(null);
    });

    it('should return null when both units are dead', () => {
      const deadUnitA = { ...testUnitA, health: 0 };
      const deadUnitB = { ...testUnitB, health: 0 };
      const winner = getWinner(deadUnitA, deadUnitB);
      expect(winner).toBe(null);
    });
  });

  describe('Complete Battle Execution', () => {
    it('should execute a single round battle that kills one unit', () => {
      // Create a scenario where one unit will die in the first round
      const strongUnit: Unit = {
        ...testUnitA,
        attack: 30,
        defense: 0
      };
      const weakUnit: Unit = {
        ...testUnitB,
        attack: 5,
        defense: 0
      };

      const rounds = [{
        unitAStance: 'aggressive' as Stance,
        unitBStance: 'defense' as Stance,
        unitATiming: 'perfect' as TimingGrade,
        unitBTiming: 'ok' as TimingGrade
      }];

      const result = executeBattle(strongUnit, weakUnit, rounds);

      expect(result.rounds).toBe(1);
      expect(result.isComplete).toBe(true);
      expect(result.log).toHaveLength(1);
      expect(result.winner).toBeDefined();
    });

    it('should execute a multi-round battle that kills one unit', () => {
      // Create a scenario where one unit will die in the second round
      const strongUnit: Unit = {
        ...testUnitA,
        attack: 20,
        defense: 0
      };
      const weakUnit: Unit = {
        ...testUnitB,
        attack: 5,
        defense: 0
      };

      const rounds = [
        {
          unitAStance: 'aggressive' as Stance,
          unitBStance: 'defense' as Stance,
          unitATiming: 'good' as TimingGrade,
          unitBTiming: 'ok' as TimingGrade
        },
        {
          unitAStance: 'feint' as Stance,
          unitBStance: 'aggressive' as Stance,
          unitATiming: 'perfect' as TimingGrade,
          unitBTiming: 'miss' as TimingGrade
        }
      ];

      const result = executeBattle(strongUnit, weakUnit, rounds);

      expect(result.rounds).toBe(2);
      expect(result.isComplete).toBe(true);
      expect(result.log).toHaveLength(2);
      expect(result.winner).toBeDefined();
    });

    it('should stop when a unit dies', () => {
      const rounds = [
        {
          unitAStance: 'aggressive' as Stance,
          unitBStance: 'defense' as Stance,
          unitATiming: 'perfect' as TimingGrade,
          unitBTiming: 'ok' as TimingGrade
        },
        {
          unitAStance: 'aggressive' as Stance,
          unitBStance: 'defense' as Stance,
          unitATiming: 'perfect' as TimingGrade,
          unitBTiming: 'ok' as TimingGrade
        }
      ];

      const result = executeBattle(testUnitA, testUnitB, rounds);

      // Should stop after first round if unit B dies
      expect(result.isComplete).toBe(true);
      expect(result.winner).toBeDefined();
    });
  });

  describe('Edge Cases and Clamping', () => {
    it('should handle units with very high attack', () => {
      const highAttackUnit: Unit = {
        ...testUnitA,
        attack: 100,
        defense: 0
      };

      const damage = calculateDamage(
        highAttackUnit,
        testUnitB,
        'aggressive',
        'aggressive',
        'perfect'
      );

      // Base: 100 - 1 = 99, stance: 1.0, timing: 1.5 = 148.5 -> 148
      expect(damage).toBe(148);
    });

    it('should handle units with very high defense', () => {
      const highDefenseUnit: Unit = {
        ...testUnitB,
        attack: 5,
        defense: 20
      };

      const damage = calculateDamage(
        testUnitA,
        highDefenseUnit,
        'aggressive',
        'aggressive',
        'ok'
      );

      // Base: 10 - 20 = -10, but minimum is 1, stance: 1.0, timing: 1.0 = 1
      expect(damage).toBe(1);
    });

    it('should handle extreme timing values', () => {
      expect(calculateTimingGrade(10000)).toBe('miss');
      expect(calculateTimingGrade(-10000)).toBe('miss');
      expect(calculateTimingGrade(0)).toBe('perfect');
    });
  });
});
