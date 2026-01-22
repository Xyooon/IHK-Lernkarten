import * as models from '../models/index.js';
import LearningEngine from '../services/LearningEngine.js';
import GamificationService from '../services/GamificationService.js';
import CardManager from '../services/CardManager.js';

/**
 * Get due cards for review
 */
export const getDueCards = async (req, res) => {
  try {
    const userId = req.userId;
    const limit = parseInt(req.query.limit) || 20;

    const dueProgress = await LearningEngine.getDueCards(userId, models);

    // Filter out any progress entries where card or deck is null
    const validProgress = dueProgress.filter(progress =>
      progress.card && progress.card.deck
    );

    // Limit results
    const limitedProgress = validProgress.slice(0, limit);

    const cards = limitedProgress.map(progress => ({
      progressId: progress.id,
      cardId: progress.card.id,
      front: progress.card.front,
      back: progress.card.back,
      difficulty: progress.card.base_difficulty,
      currentBox: progress.current_box,
      nextReview: progress.next_review,
      deckName: progress.card.deck?.name || 'Unknown',
      category: progress.card.deck?.category || 'Unknown',
      reviewsCount: progress.reviews_count,
      correctCount: progress.correct_count
    }));

    res.json({
      success: true,
      data: {
        cards,
        totalDue: dueProgress.length,
        returned: cards.length
      }
    });
  } catch (error) {
    console.error('Get due cards error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching due cards'
    });
  }
};

/**
 * Submit card review
 */
export const reviewCard = async (req, res) => {
  try {
    const userId = req.userId;
    const { cardId, isCorrect } = req.body;

    if (!cardId || typeof isCorrect !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'cardId and isCorrect (boolean) required'
      });
    }

    // Find user progress
    const userProgress = await models.UserProgress.findOne({
      where: {
        user_id: userId,
        card_id: cardId
      },
      include: [
        {
          model: models.Card,
          as: 'card'
        }
      ]
    });

    if (!userProgress) {
      return res.status(404).json({
        success: false,
        message: 'Progress record not found'
      });
    }

    // Update progress
    const progressUpdate = await LearningEngine.updateProgress(userProgress, isCorrect);

    // Calculate XP and update user
    const user = req.user;
    await GamificationService.updateStreak(user);

    let xpResult = { xpGained: 0 };
    if (isCorrect) {
      const xpGain = GamificationService.calculateXPGain(
        userProgress.card.base_difficulty,
        user.streak_days,
        isCorrect
      );
      xpResult = await GamificationService.awardXP(user, xpGain);
    }

    // Check for new achievements
    const newAchievements = await GamificationService.checkAchievements(user, models);

    res.json({
      success: true,
      message: 'Card reviewed successfully',
      data: {
        isCorrect,
        progress: progressUpdate,
        xp: xpResult,
        newAchievements: newAchievements.map(a => ({
          id: a.id,
          name: a.name,
          description: a.description,
          icon: a.icon_url,
          rarity: a.rarity
        }))
      }
    });
  } catch (error) {
    console.error('Review card error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing review'
    });
  }
};

/**
 * Get all decks
 */
export const getDecks = async (req, res) => {
  try {
    const decks = await CardManager.getAllDecks(models);

    res.json({
      success: true,
      data: { decks }
    });
  } catch (error) {
    console.error('Get decks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching decks'
    });
  }
};

/**
 * Initialize progress for all cards in a deck
 */
export const initializeDeck = async (req, res) => {
  try {
    const userId = req.userId;
    const { deckId } = req.body;

    if (!deckId) {
      return res.status(400).json({
        success: false,
        message: 'deckId required'
      });
    }

    // Get all cards in deck
    const cards = await models.Card.findAll({
      where: { deck_id: deckId, is_active: true }
    });

    if (cards.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No cards found in deck'
      });
    }

    const cardIds = cards.map(c => c.id);
    await LearningEngine.initializeProgress(userId, cardIds, models);

    res.json({
      success: true,
      message: 'Deck initialized',
      data: {
        cardsAdded: cardIds.length
      }
    });
  } catch (error) {
    console.error('Initialize deck error:', error);
    res.status(500).json({
      success: false,
      message: 'Error initializing deck'
    });
  }
};

/**
 * Get learning statistics
 */
export const getStatistics = async (req, res) => {
  try {
    const userId = req.userId;
    const stats = await LearningEngine.getStatistics(userId, models);

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics'
    });
  }
};

/**
 * Create a new custom flashcard
 */
export const createCard = async (req, res) => {
  try {
    const userId = req.userId;
    const { front, back, category, deckName, difficulty } = req.body;

    // Validate required fields
    if (!front || !back) {
      return res.status(400).json({
        success: false,
        message: 'Vorderseite und Rückseite sind erforderlich'
      });
    }

    // Find or create deck for user's custom cards
    const selectedCategory = category || 'Eigene Karten';
    const selectedDeckName = deckName || `Meine ${selectedCategory} Karten`;

    let deck = await models.Deck.findOne({
      where: {
        name: selectedDeckName,
        category: selectedCategory
      }
    });

    if (!deck) {
      deck = await models.Deck.create({
        name: selectedDeckName,
        description: 'Selbst erstellte Lernkarten',
        category: selectedCategory,
        icon: 'edit',
        is_active: true
      });
    }

    // Create the card
    const card = await models.Card.create({
      deck_id: deck.id,
      front: typeof front === 'string' ? { text: front } : front,
      back: typeof back === 'string' ? { text: back } : back,
      base_difficulty: difficulty || 3,
      damage_value: (difficulty || 3) * 20,
      tags: [],
      is_active: true
    });

    // Automatically initialize progress for this user
    await models.UserProgress.create({
      user_id: userId,
      card_id: card.id,
      current_box: 1,
      next_review: new Date(),
      reviews_count: 0,
      correct_count: 0,
      incorrect_count: 0
    });

    res.status(201).json({
      success: true,
      message: 'Lernkarte erfolgreich erstellt',
      data: {
        card: {
          id: card.id,
          front: card.front,
          back: card.back,
          deckName: deck.name,
          category: deck.category
        }
      }
    });
  } catch (error) {
    console.error('Create card error:', error);
    res.status(500).json({
      success: false,
      message: 'Fehler beim Erstellen der Lernkarte'
    });
  }
};