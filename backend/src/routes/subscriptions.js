import express from 'express';
import {
  createSubscriptionOrder,
  verifyPayment,
  getSubscription,
  getSubscriptionHistory,
  cancelSubscription,
} from '../controllers/subscriptionController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateBusinessOwnership } from '../middleware/validation.js';

const router = express.Router();

router.post('/create-order', authenticateToken, createSubscriptionOrder);
router.post('/verify-payment', authenticateToken, verifyPayment);
router.get('/:businessId', authenticateToken, validateBusinessOwnership, getSubscription);
router.get('/:businessId/history', authenticateToken, validateBusinessOwnership, getSubscriptionHistory);
router.post('/:businessId/cancel', authenticateToken, validateBusinessOwnership, cancelSubscription);

export default router;
