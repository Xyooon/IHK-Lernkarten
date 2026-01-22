import { literal } from 'sequelize';
/**
 * CardManager - Handles card import/export and deck management
 */
class CardManager {

  /**
   * Import cards from JSON
   * @param {Object} jsonData - Card data in JSON format
   * @param {Object} models - Database models
   * @returns {Object} - Import result
   */
  static async importFromJSON(jsonData, models) {
    const { Deck, Card } = models;

    try {
      // Validate JSON structure
      if (!jsonData.deck || !jsonData.cards) {
        throw new Error('Invalid JSON structure. Required: {deck, cards}');
      }

      // Create or find deck
      let deck = await Deck.findOne({
        where: { name: jsonData.deck.name }
      });

      if (!deck) {
        deck = await Deck.create({
          name: jsonData.deck.name,
          description: jsonData.deck.description || '',
          category: jsonData.deck.category || 'Hardware & Betriebssysteme',
          icon: jsonData.deck.icon || 'book'
        });
      }

      // Import cards
      const cardPromises = jsonData.cards.map(async (cardData) => {
        return await Card.create({
          deck_id: deck.id,
          front: cardData.front,
          back: cardData.back,
          base_difficulty: cardData.difficulty || 3,
          damage_value: cardData.damageValue || (cardData.difficulty || 3) * 20,
          tags: cardData.tags || []
        });
      });

      const createdCards = await Promise.all(cardPromises);

      return {
        success: true,
        deck: {
          id: deck.id,
          name: deck.name,
          category: deck.category
        },
        cardsImported: createdCards.length,
        cards: createdCards
      };
    } catch (error) {
      throw new Error(`Import failed: ${error.message}`);
    }
  }

  /**
   * Export cards to JSON format
   * @param {string} deckId - Deck ID
   * @param {Object} models - Database models
   * @returns {Object} - JSON export
   */
  static async exportToJSON(deckId, models) {
    const { Deck, Card } = models;

    const deck = await Deck.findByPk(deckId, {
      include: [
        {
          model: Card,
          as: 'cards'
        }
      ]
    });

    if (!deck) {
      throw new Error('Deck not found');
    }

    return {
      deck: {
        name: deck.name,
        description: deck.description,
        category: deck.category,
        icon: deck.icon
      },
      cards: deck.cards.map(card => ({
        front: card.front,
        back: card.back,
        difficulty: card.base_difficulty,
        damageValue: card.damage_value,
        tags: card.tags
      })),
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
  }

  /**
   * Get all decks with card count
   * @param {Object} models - Database models
   * @returns {Array} - Array of decks
   */
  static async getAllDecks(models) {
    const { Deck, Card } = models;

    const decks = await Deck.findAll({
      where: { is_active: true },
      include: [
        {
          model: Card,
          as: 'cards',
          attributes: ['id']
        }
      ]
    });

    return decks.map(deck => ({
      id: deck.id,
      name: deck.name,
      description: deck.description,
      category: deck.category,
      icon: deck.icon,
      cardCount: deck.cards.length,
      createdAt: deck.createdAt
    }));
  }

  /**
   * Get cards by category
   * @param {string} category - Category name
   * @param {number} limit - Maximum number of cards
   * @param {Object} models - Database models
   * @returns {Array} - Array of cards
   */
  static async getCardsByCategory(category, limit, models) {
    const { Card, Deck } = models;

    const cards = await Card.findAll({
      include: [
        {
          model: Deck,
          as: 'deck',
          where: { category },
          attributes: ['name', 'category']
        }
      ],
      where: { is_active: true },
      limit: limit || 20,
      order: [literal('RANDOM()')]
    });

    return cards;
  }

  /**
   * Get random cards for boss fight
   * @param {string} category - Category (optional)
   * @param {number} count - Number of cards
   * @param {Object} models - Database models
   * @returns {Array} - Array of cards
   */
  static async getRandomCardsForBossFight(category, count, models) {
    const { Card, Deck } = models;

    const whereClause = { is_active: true };
    const includeClause = {
      model: Deck,
      as: 'deck',
      attributes: ['name', 'category'],
      where: { is_active: true }
    };

    if (category && category !== 'Mixed') {
      includeClause.where = { ...includeClause.where, category };
    }

    const cards = await Card.findAll({
      include: [includeClause],
      where: whereClause,
      limit: count,
      order: [literal('RANDOM()')]
    });

    // Filter out cards with null deck (orphaned cards)
    const validCards = cards.filter(card => card.deck);

    if (validCards.length === 0) {
      throw new Error(`Keine Karten verfügbar für Kategorie: ${category}. Bitte importieren Sie zuerst Lernkarten.`);
    }

    if (validCards.length < 3) {
      throw new Error(`Nicht genügend Karten verfügbar. Mindestens 3 werden benötigt, aber nur ${validCards.length} gefunden.`);
    }

    return validCards;
  }
}

export default CardManager;