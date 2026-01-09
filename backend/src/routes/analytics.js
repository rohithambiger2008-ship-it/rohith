import express from 'express';
import { analyticsController } from '../controllers/analyticsController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

router.get('/', authMiddleware, analyticsController.getAnalytics);
router.get('/daily', authMiddleware, analyticsController.getDailyBreakdown);

export default router;
