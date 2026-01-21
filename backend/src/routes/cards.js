import express from 'express';
import {
  getDueCards,
  reviewCard,
  getDecks,
  initializeDeck,
  getStatistics
} from '../controllers/cardController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/due', getDueCards);
router.post('/review', reviewCard);
router.get('/decks', getDecks);
router.post('/decks/initialize', initializeDeck);
router.get('/statistics', getStatistics);

export default router;