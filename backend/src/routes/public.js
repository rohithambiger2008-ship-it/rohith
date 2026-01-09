import express from 'express';
import { Business } from '../models/Business.js';
import { Service } from '../models/Service.js';
import { trackPageView, trackWhatsAppClick } from '../controllers/analyticsController.js';

const router = express.Router();

router.get('/business/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;

    const business = await Business.findBySlug(slug);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    if (!business.is_active) {
      return res.status(403).json({
        success: false,
        message: 'This business is currently inactive',
      });
    }

    const services = await Service.findByBusinessId(business.id);

    res.json({
      success: true,
      data: {
        business,
        services,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/business/:slug/track-view', async (req, res, next) => {
  try {
    const { slug } = req.params;

    const business = await Business.findBySlug(slug);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    req.params.businessId = business.id;
    trackPageView(req, res, next);
  } catch (error) {
    next(error);
  }
});

router.post('/business/:slug/track-whatsapp-click', async (req, res, next) => {
  try {
    const { slug } = req.params;

    const business = await Business.findBySlug(slug);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    req.params.businessId = business.id;
    trackWhatsAppClick(req, res, next);
  } catch (error) {
    next(error);
  }
});

export default router;
