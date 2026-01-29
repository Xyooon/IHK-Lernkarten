import bossFightSession from '../services/BossFightSession.js';
import CardManager from '../services/CardManager.js';
import GamificationService from '../services/GamificationService.js';
import * as models from '../models/index.js';

/**
 * Start a boss fight session
 */
export const startBossFight = async (req, res) => {
  try {
    const userId = req.userId;
    const { category, difficulty } = req.body;

    // Defaults
    const cardCount = 15;
    const selectedCategory = category || 'Mixed';
    const difficultyLevel = difficulty || 'normal';

    // Boss configuration based on difficulty
    const bossConfig = {
      easy: { bossHP: 300, playerHP: 150, timeLimit: 900 },
      normal: { bossHP: 500, playerHP: 100, timeLimit: 600 },
      hard: { bossHP: 800, playerHP: 75, timeLimit: 480 }
    };

    const config = bossConfig[difficultyLevel] || bossConfig.normal;
    config.category = selectedCategory;

    // Get random cards
    const cards = await CardManager.getRandomCardsForBossFight(
      selectedCategory,
      cardCount,
      models
    );

    // Calculate Dynamic Boss HP based on total damage potential of the drawn cards
    const totalDamagePotential = cards.reduce((sum, card) => sum + (card.damage_value || 20), 0);

    // Difficulty Multipliers (How much of the total potential damage must be dealt?)
    // Easy: 60% of cards/damage must be correct
    // Normal: 80% of cards/damage must be correct
    // Hard: 95% of cards/damage must be correct
    const hpMultipliers = {
      easy: 0.6,
      normal: 0.8,
      hard: 0.95
    };

    const multiplier = hpMultipliers[difficultyLevel] || 0.8;
    const dynamicBossHP = Math.floor(totalDamagePotential * multiplier);

    // Update config with dynamic HP
    config.bossHP = dynamicBossHP;
    config.maxBossHP = dynamicBossHP; // Ensure max is set too if needed by session

    // Start session
    const sessionData = bossFightSession.startSession(userId, cards, config);

    res.json({
      success: true,
      message: 'Boss fight started',
      data: sessionData
    });
  } catch (error) {
    console.error('Start boss fight error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error starting boss fight'
    });
  }
};

/**
 * Submit answer in boss fight
 */
export const submitBossFightAnswer = async (req, res) => {
  try {
    const { sessionId, cardId, isCorrect } = req.body;

    if (!sessionId || !cardId || typeof isCorrect !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'sessionId, cardId, and isCorrect required'
      });
    }

    // Process answer
    const result = bossFightSession.processAnswer(sessionId, cardId, isCorrect);

    // If battle ended, award XP
    if (result.status !== 'ongoing') {
      const user = req.user;

      if (result.xpReward > 0) {
        const xpResult = await GamificationService.awardXP(user, result.xpReward);
        result.xpResult = xpResult;
      }

      // Check achievements
      const newAchievements = await GamificationService.checkAchievements(user, models);
      result.newAchievements = newAchievements.map(a => ({
        id: a.id,
        name: a.name,
        description: a.description,
        icon: a.icon_url,
        rarity: a.rarity
      }));
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Submit boss fight answer error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error processing answer'
    });
  }
};

/**
 * Get current boss fight session status
 */
export const getBossFightStatus = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = bossFightSession.getSession(sessionId);

    res.json({
      success: true,
      data: session
    });
  } catch (error) {
    console.error('Get boss fight status error:', error);
    res.status(404).json({
      success: false,
      message: error.message || 'Session not found'
    });
  }
};

/**
 * Cancel boss fight session
 */
export const cancelBossFight = async (req, res) => {
  try {
    const { sessionId } = req.params;

    bossFightSession.cancelSession(sessionId);

    res.json({
      success: true,
      message: 'Boss fight cancelled'
    });
  } catch (error) {
    console.error('Cancel boss fight error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling boss fight'
    });
  }
};