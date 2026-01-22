import { Op } from 'sequelize';
/**
 * LearningEngine - Implements Spaced Repetition (Leitner System)
 * Formula: Interval = 2^(Box-1) days
 */
class LearningEngine {
  
  /**
   * Calculate next review date based on Leitner box
   * @param {number} box - Current box number (1-5)
   * @returns {Date} - Next review date
   */
  static calculateNextReview(box) {
    const intervalDays = Math.pow(2, box - 1);
    const now = new Date();
    const nextReview = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
    return nextReview;
  }

  /**
   * Update user progress after card review
   * @param {Object} userProgress - UserProgress instance
   * @param {boolean} isCorrect - Whether answer was correct
   * @returns {Object} - Updated progress data
   */
  static async updateProgress(userProgress, isCorrect) {
    let newBox = userProgress.current_box;

    if (isCorrect) {
      // Move to next box (max 5)
      newBox = Math.min(userProgress.current_box + 1, 5);
      userProgress.correct_count += 1;
    } else {
      // Move back to box 1
      newBox = 1;
      userProgress.incorrect_count += 1;
    }

    userProgress.current_box = newBox;
    userProgress.reviews_count += 1;
    userProgress.last_reviewed = new Date();
    userProgress.next_review = this.calculateNextReview(newBox);

    await userProgress.save();

    return {
      box: newBox,
      nextReview: userProgress.next_review,
      reviewsCount: userProgress.reviews_count,
      correctCount: userProgress.correct_count,
      incorrectCount: userProgress.incorrect_count
    };
  }

  /**
   * Get due cards for a user
   * @param {string} userId - User ID
   * @param {Object} models - Database models
   * @returns {Array} - Array of due cards with progress
   */
  static async getDueCards(userId, models) {
    const { UserProgress, Card, Deck } = models;
    const now = new Date();

    const dueProgress = await UserProgress.findAll({
      where: {
        user_id: userId,
        next_review: {
          [Op.lte]: now
        }
      },
      include: [
        {
          model: Card,
          as: 'card',
          include: [
            {
              model: Deck,
              as: 'deck'
            }
          ]
        }
      ],
      order: [['next_review', 'ASC']]
    });

    return dueProgress;
  }

  /**
   * Initialize progress for new cards
   * @param {string} userId - User ID
   * @param {Array} cardIds - Array of card IDs
   * @param {Object} models - Database models
   */
  static async initializeProgress(userId, cardIds, models) {
    const { UserProgress } = models;
    
    const progressRecords = cardIds.map(cardId => ({
      user_id: userId,
      card_id: cardId,
      current_box: 1,
      next_review: new Date()
    }));

    await UserProgress.bulkCreate(progressRecords, {
      ignoreDuplicates: true
    });
  }

  /**
   * Get learning statistics for user
   * @param {string} userId - User ID
   * @param {Object} models - Database models
   * @returns {Object} - Statistics object
   */
  static async getStatistics(userId, models) {
    const { UserProgress } = models;

    const allProgress = await UserProgress.findAll({
      where: { user_id: userId }
    });

    const now = new Date();
    const dueCards = allProgress.filter(p => new Date(p.next_review) <= now).length;
    const totalCards = allProgress.length;
    
    const boxDistribution = {
      box1: allProgress.filter(p => p.current_box === 1).length,
      box2: allProgress.filter(p => p.current_box === 2).length,
      box3: allProgress.filter(p => p.current_box === 3).length,
      box4: allProgress.filter(p => p.current_box === 4).length,
      box5: allProgress.filter(p => p.current_box === 5).length
    };

    const totalReviews = allProgress.reduce((sum, p) => sum + p.reviews_count, 0);
    const totalCorrect = allProgress.reduce((sum, p) => sum + p.correct_count, 0);
    const totalIncorrect = allProgress.reduce((sum, p) => sum + p.incorrect_count, 0);
    
    const accuracy = totalReviews > 0 
      ? Math.round((totalCorrect / totalReviews) * 100) 
      : 0;

    return {
      totalCards,
      dueCards,
      boxDistribution,
      totalReviews,
      accuracy,
      mastered: boxDistribution.box5
    };
  }
}

export default LearningEngine;