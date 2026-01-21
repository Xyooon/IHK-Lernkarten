/**
 * GamificationService - Handles XP, Levels, and Achievements
 * Formula: XP = Difficulty * 10 * Streak-Multiplier
 */
class GamificationService {
  
  /**
   * Calculate XP gain from a card review
   * @param {number} difficulty - Card difficulty (1-5)
   * @param {number} streakDays - Current streak days
   * @param {boolean} isCorrect - Whether answer was correct
   * @returns {number} - XP gained
   */
  static calculateXPGain(difficulty, streakDays, isCorrect) {
    if (!isCorrect) return 0;
    
    const baseXP = difficulty * 10;
    const streakMultiplier = 1 + (Math.min(streakDays, 30) * 0.01); // Max 1.3x at 30 days
    
    return Math.floor(baseXP * streakMultiplier);
  }

  /**
   * Calculate level from total XP
   * Formula: Level = floor(sqrt(XP / 100)) + 1
   * @param {number} totalXP - Total experience points
   * @returns {number} - Current level
   */
  static calculateLevel(totalXP) {
    return Math.floor(Math.sqrt(totalXP / 100)) + 1;
  }

  /**
   * Calculate XP required for next level
   * @param {number} currentLevel - Current level
   * @returns {number} - XP needed for next level
   */
  static getXPForNextLevel(currentLevel) {
    return Math.pow(currentLevel, 2) * 100;
  }

  /**
   * Calculate progress to next level
   * @param {number} totalXP - Total XP
   * @param {number} currentLevel - Current level
   * @returns {Object} - Progress information
   */
  static getLevelProgress(totalXP, currentLevel) {
    const currentLevelXP = Math.pow(currentLevel - 1, 2) * 100;
    const nextLevelXP = this.getXPForNextLevel(currentLevel);
    const xpInCurrentLevel = totalXP - currentLevelXP;
    const xpNeededForLevel = nextLevelXP - currentLevelXP;
    const progressPercent = Math.floor((xpInCurrentLevel / xpNeededForLevel) * 100);

    return {
      currentLevel,
      totalXP,
      xpInCurrentLevel,
      xpNeededForLevel,
      nextLevelXP,
      progressPercent: Math.min(progressPercent, 100)
    };
  }

  /**
   * Award XP to user and update level
   * @param {Object} user - User instance
   * @param {number} xpGain - XP to award
   * @returns {Object} - Update result
   */
  static async awardXP(user, xpGain) {
    const oldLevel = user.current_level;
    const oldXP = user.total_xp;

    user.total_xp += xpGain;
    const newLevel = this.calculateLevel(user.total_xp);
    user.current_level = newLevel;

    await user.save();

    const leveledUp = newLevel > oldLevel;

    return {
      xpGained: xpGain,
      totalXP: user.total_xp,
      oldLevel,
      newLevel,
      leveledUp,
      progress: this.getLevelProgress(user.total_xp, newLevel)
    };
  }

  /**
   * Update and calculate user streak
   * @param {Object} user - User instance
   * @returns {Object} - Streak information
   */
  static async updateStreak(user) {
    const now = new Date();
    const lastLogin = user.last_login ? new Date(user.last_login) : null;
    
    if (!lastLogin) {
      user.streak_days = 1;
      user.last_login = now;
      await user.save();
      return { streakDays: 1, isNewStreak: true };
    }

    const daysDiff = Math.floor((now - lastLogin) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
      // Same day, no change
      return { streakDays: user.streak_days, isNewStreak: false };
    } else if (daysDiff === 1) {
      // Consecutive day, increment streak
      user.streak_days += 1;
      user.last_login = now;
      await user.save();
      return { streakDays: user.streak_days, isNewStreak: false };
    } else {
      // Streak broken, reset to 1
      user.streak_days = 1;
      user.last_login = now;
      await user.save();
      return { streakDays: 1, isNewStreak: true, streakBroken: true };
    }
  }

  /**
   * Check and unlock achievements for user
   * @param {Object} user - User instance
   * @param {Object} models - Database models
   * @returns {Array} - Newly unlocked achievements
   */
  static async checkAchievements(user, models) {
    const { Achievement, UserAchievement, UserProgress } = models;

    // Get all achievements
    const allAchievements = await Achievement.findAll({
      where: { is_active: true }
    });

    // Get user's unlocked achievements
    const unlockedAchievements = await user.getAchievements();
    const unlockedIds = unlockedAchievements.map(a => a.id);

    // Get user stats
    const userProgress = await UserProgress.findAll({
      where: { user_id: user.id }
    });

    const totalReviews = userProgress.reduce((sum, p) => sum + p.reviews_count, 0);
    const totalCorrect = userProgress.reduce((sum, p) => sum + p.correct_count, 0);
    const masteredCards = userProgress.filter(p => p.current_box === 5).length;

    const newlyUnlocked = [];

    for (const achievement of allAchievements) {
      if (unlockedIds.includes(achievement.id)) continue;

      const criteria = achievement.criteria;
      let shouldUnlock = false;

      switch (criteria.type) {
        case 'total_xp':
          shouldUnlock = user.total_xp >= criteria.value;
          break;
        case 'level':
          shouldUnlock = user.current_level >= criteria.value;
          break;
        case 'streak':
          shouldUnlock = user.streak_days >= criteria.value;
          break;
        case 'reviews':
          shouldUnlock = totalReviews >= criteria.value;
          break;
        case 'correct_answers':
          shouldUnlock = totalCorrect >= criteria.value;
          break;
        case 'mastered_cards':
          shouldUnlock = masteredCards >= criteria.value;
          break;
      }

      if (shouldUnlock) {
        await UserAchievement.create({
          user_id: user.id,
          achievement_id: achievement.id
        });
        newlyUnlocked.push(achievement);
      }
    }

    return newlyUnlocked;
  }
}

export default GamificationService;