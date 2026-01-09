import express from 'express';
import {
  createBusiness,
  getBusiness,
  getUserBusinesses,
  updateBusiness,
  deleteBusiness,
  checkSlugAvailability,
} from '../controllers/businessController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateBusinessOwnership } from '../middleware/validation.js';
import { businessValidation, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

router.post('/', authenticateToken, businessValidation, handleValidationErrors, createBusiness);
router.get('/', authenticateToken, getUserBusinesses);
router.get('/check-slug/:slug', checkSlugAvailability);
router.get('/:businessId', authenticateToken, getBusiness);
router.put('/:businessId', authenticateToken, validateBusinessOwnership, updateBusiness);
router.delete('/:businessId', authenticateToken, validateBusinessOwnership, deleteBusiness);

export default router;
