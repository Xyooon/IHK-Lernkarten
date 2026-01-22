import * as models from '../models/index.js';
import GamificationService from '../services/GamificationService.js';
import LearningEngine from '../services/LearningEngine.js';

/**
 * Get user statistics and dashboard data
 */
export const getUserStats = async (req, res) => {
  try {
    const user = req.user;

    // Update streak
    await GamificationService.updateStreak(user);

    // Get level progress
    const levelProgress = GamificationService.getLevelProgress(
      user.total_xp,
      user.current_level
    );

    // Get learning stats
    const learningStats = await LearningEngine.getStatistics(user.id, models);

    // Get achievements
    const achievements = await user.getAchievements({
      through: {
        attributes: ['unlocked_at']
      }
    });

    const formattedAchievements = achievements.map(achievement => ({
      id: achievement.id,
      name: achievement.name,
      description: achievement.description,
      icon: achievement.icon_url,
      rarity: achievement.rarity,
      points: achievement.points,
      unlockedAt: achievement.UserAchievement.unlocked_at
    }));

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          totalXP: user.total_xp,
          currentLevel: user.current_level,
          streakDays: user.streak_days,
          lastLogin: user.last_login
        },
        levelProgress,
        learningStats,
        achievements: formattedAchievements,
        achievementCount: formattedAchievements.length
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user statistics'
    });
  }
};

/**
 * Get user achievements
 */
export const getUserAchievements = async (req, res) => {
  try {
    const user = req.user;

    // Get unlocked achievements
    const unlockedAchievements = await user.getAchievements({
      through: {
        attributes: ['unlocked_at']
      },
      order: [['createdAt', 'DESC']]
    });

    // Get all achievements to show locked ones
    const allAchievements = await models.Achievement.findAll({
      where: { is_active: true }
    });

    const unlockedIds = unlockedAchievements.map(a => a.id);

    const achievements = allAchievements.map(achievement => {
      const unlocked = unlockedIds.includes(achievement.id);
      const unlockedData = unlocked 
        ? unlockedAchievements.find(a => a.id === achievement.id)
        : null;

      return {
        id: achievement.id,
        name: achievement.name,
        description: achievement.description,
        icon: achievement.icon_url,
        rarity: achievement.rarity,
        points: achievement.points,
        unlocked,
        unlockedAt: unlocked ? unlockedData.UserAchievement.unlocked_at : null,
        criteria: achievement.criteria
      };
    });

    res.json({
      success: true,
      data: {
        achievements,
        totalAchievements: achievements.length,
        unlockedCount: unlockedAchievements.length
      }
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching achievements'
    });
  }
};

/**
 * Get user learning history
 */
export const getLearningHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const limit = parseInt(req.query.limit) || 50;

    const history = await models.UserProgress.findAll({
      where: { 
        user_id: userId,
        reviews_count: { [models.UserProgress.sequelize.Sequelize.Op.gt]: 0 }
      },
      include: [
        {
          model: models.Card,
          as: 'card',
          include: [
            {
              model: models.Deck,
              as: 'deck',
              attributes: ['name', 'category']
            }
          ]
        }
      ],
      order: [['last_reviewed', 'DESC']],
      limit
    });

    const formattedHistory = history.map(progress => ({
      cardId: progress.card_id,
      deckName: progress.card.deck.name,
      category: progress.card.deck.category,
      currentBox: progress.current_box,
      reviewsCount: progress.reviews_count,
      correctCount: progress.correct_count,
      incorrectCount: progress.incorrect_count,
      lastReviewed: progress.last_reviewed,
      nextReview: progress.next_review,
      accuracy: progress.reviews_count > 0 
        ? Math.round((progress.correct_count / progress.reviews_count) * 100)
        : 0
    }));

    res.json({
      success: true,
      data: {
        history: formattedHistory,
        count: formattedHistory.length
      }
    });
  } catch (error) {
    console.error('Get learning history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching learning history'
    });
  }
};