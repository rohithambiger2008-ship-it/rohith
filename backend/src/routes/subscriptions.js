import express from 'express';
import { subscriptionController } from '../controllers/subscriptionController.js';
import { validateSubscription } from '../middleware/validation.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post('/create-order', authMiddleware, subscriptionController.createOrder);
router.post('/verify-payment', authMiddleware, validateSubscription, subscriptionController.verifyPayment);
router.get('/plans', subscriptionController.getPlans);
router.get('/:businessId', authMiddleware, subscriptionController.getSubscription);
router.post('/:businessId/cancel', authMiddleware, subscriptionController.cancelSubscription);
router.get('/:businessId/history', authMiddleware, subscriptionController.getHistory);

export default router;
