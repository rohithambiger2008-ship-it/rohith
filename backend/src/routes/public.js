import express from 'express';
import { publicController } from '../controllers/publicController.js';

const router = express.Router();

router.get('/business/:slug', publicController.getBusinessBySlug);
router.post('/business/:slug/track-view', publicController.trackView);
router.post('/business/:slug/track-whatsapp-click', publicController.trackWhatsAppClick);
router.get('/business/:slug/service/:serviceId/whatsapp-link', publicController.getServiceWhatsAppLink);

export default router;
