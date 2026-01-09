import express from 'express';
import {
  getAnalytics,
  getDailyAnalytics,
} from '../controllers/analyticsController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateBusinessOwnership, validateProAccess } from '../middleware/validation.js';

const router = express.Router();

router.get(
  '/:businessId',
  authenticateToken,
  validateBusinessOwnership,
  validateProAccess,
  getAnalytics
);
router.get(
  '/:businessId/daily',
  authenticateToken,
  validateBusinessOwnership,
  validateProAccess,
  getDailyAnalytics
);

export default router;
