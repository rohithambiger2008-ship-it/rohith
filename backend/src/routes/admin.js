import express from 'express';
import {
  adminLogin,
  createAdmin,
  getAllBusinesses,
  getAllUsers,
  getPlatformAnalytics,
  toggleBusinessStatus,
  deleteBusiness,
} from '../controllers/adminController.js';
import { authenticateAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

router.post('/login', adminLogin);
router.post('/create', createAdmin);
router.get('/businesses', authenticateAdmin, getAllBusinesses);
router.get('/users', authenticateAdmin, getAllUsers);
router.get('/analytics', authenticateAdmin, getPlatformAnalytics);
router.put('/businesses/:businessId/toggle-status', authenticateAdmin, toggleBusinessStatus);
router.delete('/businesses/:businessId', authenticateAdmin, deleteBusiness);

export default router;
