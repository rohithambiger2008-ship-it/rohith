import express from 'express';
import { adminController } from '../controllers/adminController.js';
import { adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', adminController.login);
router.get('/stats', adminController.getStats);
router.get('/businesses', adminController.getAllBusinesses);
router.get('/users', adminController.getAllUsers);
router.get('/analytics', adminController.getAnalytics);
router.put('/businesses/:businessId/toggle-status', adminController.toggleBusinessStatus);
router.delete('/businesses/:businessId', adminController.deleteBusiness);

export default router;
