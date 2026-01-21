import express from 'express';
import {
  getUserStats,
  getUserAchievements,
  getLearningHistory
} from '../controllers/userController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/stats', getUserStats);
router.get('/achievements', getUserAchievements);
router.get('/history', getLearningHistory);

export default router;