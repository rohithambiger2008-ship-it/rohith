import express from 'express';
import {
  createService,
  getServices,
  updateService,
  deleteService,
  getWhatsAppLink,
} from '../controllers/serviceController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateBusinessOwnership, validatePlanLimits } from '../middleware/validation.js';
import { serviceValidation, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

router.post(
  '/:businessId',
  authenticateToken,
  validateBusinessOwnership,
  validatePlanLimits,
  serviceValidation,
  handleValidationErrors,
  createService
);
router.get('/:businessId', authenticateToken, validateBusinessOwnership, getServices);
router.put('/:businessId/:serviceId', authenticateToken, validateBusinessOwnership, updateService);
router.delete('/:businessId/:serviceId', authenticateToken, validateBusinessOwnership, deleteService);
router.get('/whatsapp/:serviceId', getWhatsAppLink);

export default router;
