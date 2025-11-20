/**
 * XP and Level Calculation Service
 */

export interface XPUpdate {
  newXp: number;
  newLevel: number;
  xpGained: number;
  leveledUp: boolean;
}

/**
 * Calculate level from XP (simple formula: level = floor(xp / 100) + 1)
 */
export function calculateLevel(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

/**
 * Calculate XP needed for next level
 */
export function xpForNextLevel(currentLevel: number): number {
  return currentLevel * 100;
}

/**
 * Update XP and check for level up
 */
export function updateXP(currentXp: number, xpToAdd: number): XPUpdate {
  const oldLevel = calculateLevel(currentXp);
  const newXp = currentXp + xpToAdd;
  const newLevel = calculateLevel(newXp);

  return {
    newXp,
    newLevel,
    xpGained: xpToAdd,
    leveledUp: newLevel > oldLevel,
  };
}

/**
 * Calculate XP from quiz score (score is 0-100)
 */
export function calculateXPFromScore(score: number): number {
  // Award XP based on score: 0-100 score = 0-50 XP
  return Math.floor(score / 2);
}

/**
 * Update streak days logic
 * Returns new streak count
 */
export function updateStreak(lastActivityDate: Date | null): number {
  if (!lastActivityDate) {
    return 1;
  }

  const now = new Date();
  const lastActivity = new Date(lastActivityDate);

  // Reset to midnight for date comparison
  now.setHours(0, 0, 0, 0);
  lastActivity.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    // Same day, no streak change
    return 0; // Indicates no change
  } else if (diffDays === 1) {
    // Consecutive day, increment streak
    return 1; // Indicates increment
  } else {
    // Streak broken, reset to 1
    return -1; // Indicates reset
  }
}
