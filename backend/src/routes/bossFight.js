import express from 'express';
import {
  startBossFight,
  submitBossFightAnswer,
  getBossFightStatus,
  cancelBossFight
} from '../controllers/bossFightController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/start', startBossFight);
router.post('/answer', submitBossFightAnswer);
router.get('/:sessionId', getBossFightStatus);
router.delete('/:sessionId', cancelBossFight);

export default router;