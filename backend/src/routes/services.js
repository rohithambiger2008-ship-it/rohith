import express from 'express';
import { serviceController } from '../controllers/serviceController.js';
import { validateService } from '../middleware/validation.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

router.get('/', authMiddleware, serviceController.getAll);
router.post('/', authMiddleware, validateService, serviceController.create);
router.put('/:serviceId', authMiddleware, serviceController.update);
router.delete('/:serviceId', authMiddleware, serviceController.delete);
router.get('/:serviceId/whatsapp-link', authMiddleware, serviceController.getWhatsAppLink);
router.post('/track-whatsapp-click', serviceController.trackWhatsAppClick);

export default router;
