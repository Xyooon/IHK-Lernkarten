/**
 * BossFightSession - Manages time-based challenge sessions
 */
class BossFightSession {
  constructor() {
    this.sessions = new Map(); // In-memory session storage
  }

  /**
   * Start a new boss fight session
   * @param {string} userId - User ID
   * @param {Array} cards - Array of card objects
   * @param {Object} config - Boss configuration
   * @returns {Object} - Session data
   */
  startSession(userId, cards, config = {}) {
    const sessionId = this.generateSessionId();

    const session = {
      id: sessionId,
      userId,
      cards: cards.map(c => ({
        id: c.id,
        front: c.front,
        back: c.back,
        difficulty: c.base_difficulty,
        damageValue: c.damage_value || (c.base_difficulty * 20)
      })),
      bossHP: config.bossHP || 500,
      maxBossHP: config.bossHP || 500,
      playerHP: config.playerHP || 100,
      maxPlayerHP: config.playerHP || 100,
      timeLimit: config.timeLimit || 600, // 10 minutes in seconds
      startTime: Date.now(),
      currentCardIndex: 0,
      totalDamageDealt: 0,
      correctAnswers: 0,
      incorrectAnswers: 0,
      isActive: true,
      category: config.category || 'Mixed'
    };

    this.sessions.set(sessionId, session);

    return {
      sessionId,
      bossHP: session.bossHP,
      maxBossHP: session.maxBossHP,
      playerHP: session.playerHP,
      maxPlayerHP: session.maxPlayerHP,
      timeLimit: session.timeLimit,
      totalCards: session.cards.length,
      currentCard: session.cards[0],
      category: session.category
    };
  }

  /**
   * Process an answer in a boss fight
   * @param {string} sessionId - Session ID
   * @param {string} cardId - Card ID
   * @param {boolean} isCorrect - Whether answer was correct
   * @returns {Object} - Battle result
   */
  processAnswer(sessionId, cardId, isCorrect) {
    const session = this.sessions.get(sessionId);

    if (!session) {
      throw new Error('Session not found');
    }

    if (!session.isActive) {
      throw new Error('Session is no longer active');
    }

    // Check time limit
    const elapsedTime = Math.floor((Date.now() - session.startTime) / 1000);
    if (elapsedTime >= session.timeLimit) {
      session.isActive = false;
      return this.getSessionResult(sessionId, 'timeout');
    }

    const currentCard = session.cards[session.currentCardIndex];

    if (currentCard.id !== cardId) {
      throw new Error('Card mismatch');
    }

    if (isCorrect) {
      // Deal damage to boss
      const damage = currentCard.damageValue;
      session.bossHP = Math.max(0, session.bossHP - damage);
      session.totalDamageDealt += damage;
      session.correctAnswers += 1;
    } else {
      // Player takes damage
      const rawDamage = Math.floor(currentCard.difficulty * 5);
      // Cap damage to prevent instant kills (max 25 damage per hit)
      const playerDamage = Math.min(rawDamage, 25);

      session.playerHP = Math.max(0, session.playerHP - playerDamage);
      session.incorrectAnswers += 1;
    }

    // Move to next card
    session.currentCardIndex += 1;

    // Check win/lose conditions
    if (session.bossHP <= 0) {
      session.isActive = false;
      return this.getSessionResult(sessionId, 'victory');
    }

    if (session.playerHP <= 0) {
      session.isActive = false;
      return this.getSessionResult(sessionId, 'defeat');
    }

    if (session.currentCardIndex >= session.cards.length) {
      session.isActive = false;
      return this.getSessionResult(sessionId, 'completed');
    }

    // Continue battle
    return {
      status: 'ongoing',
      bossHP: session.bossHP,
      maxBossHP: session.maxBossHP,
      playerHP: session.playerHP,
      maxPlayerHP: session.maxPlayerHP,
      currentCardIndex: session.currentCardIndex,
      totalCards: session.cards.length,
      nextCard: session.cards[session.currentCardIndex],
      remainingTime: session.timeLimit - elapsedTime,
      correctAnswers: session.correctAnswers,
      incorrectAnswers: session.incorrectAnswers,
      isCorrect
    };
  }

  /**
   * Get session result and calculate rewards
   * @param {string} sessionId - Session ID
   * @param {string} outcome - 'victory', 'defeat', 'timeout', 'completed'
   * @returns {Object} - Final result
   */
  getSessionResult(sessionId, outcome) {
    const session = this.sessions.get(sessionId);

    if (!session) {
      throw new Error('Session not found');
    }

    const elapsedTime = Math.floor((Date.now() - session.startTime) / 1000);
    const isVictory = outcome === 'victory' || (outcome === 'completed' && session.bossHP <= 0);

    let xpReward = session.correctAnswers * 50;
    if (isVictory) {
      xpReward += 200; // Victory bonus

      // Time bonus (faster completion = more XP)
      const timeBonus = Math.floor((session.timeLimit - elapsedTime) / 10);
      xpReward += Math.max(0, timeBonus);
    }

    const result = {
      status: isVictory ? 'victory' : outcome,
      bossHP: session.bossHP,
      maxBossHP: session.maxBossHP,
      playerHP: session.playerHP,
      maxPlayerHP: session.maxPlayerHP,
      totalDamageDealt: session.totalDamageDealt,
      correctAnswers: session.correctAnswers,
      incorrectAnswers: session.incorrectAnswers,
      totalCards: session.cards.length,
      elapsedTime,
      timeLimit: session.timeLimit,
      xpReward,
      category: session.category
    };

    // Clean up session after a delay
    setTimeout(() => {
      this.sessions.delete(sessionId);
    }, 60000); // 1 minute

    return result;
  }

  /**
   * Get current session status
   * @param {string} sessionId - Session ID
   * @returns {Object} - Session status
   */
  getSession(sessionId) {
    const session = this.sessions.get(sessionId);

    if (!session) {
      throw new Error('Session not found');
    }

    const elapsedTime = Math.floor((Date.now() - session.startTime) / 1000);
    const remainingTime = Math.max(0, session.timeLimit - elapsedTime);

    return {
      sessionId,
      bossHP: session.bossHP,
      maxBossHP: session.maxBossHP,
      playerHP: session.playerHP,
      maxPlayerHP: session.maxPlayerHP,
      currentCardIndex: session.currentCardIndex,
      totalCards: session.cards.length,
      currentCard: session.cards[session.currentCardIndex],
      remainingTime,
      isActive: session.isActive && remainingTime > 0,
      correctAnswers: session.correctAnswers,
      incorrectAnswers: session.incorrectAnswers
    };
  }

  /**
   * Generate unique session ID
   * @returns {string} - Session ID
   */
  generateSessionId() {
    return `boss_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Cancel a session
   * @param {string} sessionId - Session ID
   */
  cancelSession(sessionId) {
    this.sessions.delete(sessionId);
  }
}

// Singleton instance
const bossFightSession = new BossFightSession();

export default bossFightSession;