import { calculateLevel, xpForNextLevel, updateXP, calculateXPFromScore, updateStreak } from '../xpService';

describe('XP Service', () => {
  describe('calculateLevel', () => {
    it('should calculate level 1 for 0-99 XP', () => {
      expect(calculateLevel(0)).toBe(1);
      expect(calculateLevel(50)).toBe(1);
      expect(calculateLevel(99)).toBe(1);
    });

    it('should calculate level 2 for 100-199 XP', () => {
      expect(calculateLevel(100)).toBe(2);
      expect(calculateLevel(150)).toBe(2);
      expect(calculateLevel(199)).toBe(2);
    });

    it('should calculate level correctly for high XP', () => {
      expect(calculateLevel(1000)).toBe(11);
      expect(calculateLevel(9999)).toBe(100);
    });
  });

  describe('xpForNextLevel', () => {
    it('should calculate XP needed for next level', () => {
      expect(xpForNextLevel(1)).toBe(100);
      expect(xpForNextLevel(5)).toBe(500);
      expect(xpForNextLevel(10)).toBe(1000);
    });
  });

  describe('updateXP', () => {
    it('should update XP without level up', () => {
      const result = updateXP(50, 30);
      expect(result.newXp).toBe(80);
      expect(result.newLevel).toBe(1);
      expect(result.xpGained).toBe(30);
      expect(result.leveledUp).toBe(false);
    });

    it('should update XP with level up', () => {
      const result = updateXP(90, 20);
      expect(result.newXp).toBe(110);
      expect(result.newLevel).toBe(2);
      expect(result.xpGained).toBe(20);
      expect(result.leveledUp).toBe(true);
    });

    it('should handle multiple level ups', () => {
      const result = updateXP(50, 250);
      expect(result.newXp).toBe(300);
      expect(result.newLevel).toBe(4);
      expect(result.xpGained).toBe(250);
      expect(result.leveledUp).toBe(true);
    });
  });

  describe('calculateXPFromScore', () => {
    it('should calculate XP from perfect score', () => {
      expect(calculateXPFromScore(100)).toBe(50);
    });

    it('should calculate XP from 80% score', () => {
      expect(calculateXPFromScore(80)).toBe(40);
    });

    it('should calculate XP from 0% score', () => {
      expect(calculateXPFromScore(0)).toBe(0);
    });

    it('should round down fractional XP', () => {
      expect(calculateXPFromScore(75)).toBe(37);
    });
  });

  describe('updateStreak', () => {
    it('should return 0 for same day activity', () => {
      const today = new Date();
      expect(updateStreak(today)).toBe(0);
    });

    it('should return 1 for consecutive day', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(updateStreak(yesterday)).toBe(1);
    });

    it('should return -1 for broken streak', () => {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      expect(updateStreak(threeDaysAgo)).toBe(-1);
    });

    it('should return 1 for first activity', () => {
      expect(updateStreak(null)).toBe(1);
    });
  });
});
