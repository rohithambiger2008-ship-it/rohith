import businessModel from '../models/Business.js';
import serviceModel from '../models/Service.js';
import analyticsModel from '../models/Analytics.js';
import { AppError } from '../middleware/errorHandler.js';
import config from '../config/env.js';

export const publicController = {
  async getBusinessBySlug(req, res, next) {
    try {
      const { slug } = req.params;

      const business = await businessModel.findBySlug(slug);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (!business.is_active) {
        throw new AppError('Business is not available', 403);
      }

      const services = await serviceModel.findByBusinessId(business.id);

      const servicesWithLinks = services.map((service) => ({
        ...service,
        whatsappLink: generateWhatsAppLink(business.whatsapp_number, service, business.business_name),
      }));

      res.json({
        success: true,
        data: {
          business: {
            id: business.id,
            businessName: business.business_name,
            category: business.category,
            city: business.city,
            phone: business.phone,
            whatsappNumber: business.whatsapp_number,
            address: business.address,
            logoUrl: business.logo_url,
            tagline: business.tagline,
            aboutUs: business.about_us,
            description: business.description,
            websiteSlug: business.website_slug,
          },
          services: servicesWithLinks,
          websiteUrl: `https://${slug}.${config.platformDomain}`,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async trackView(req, res, next) {
    try {
      const { slug } = req.params;

      const business = await businessModel.findBySlug(slug);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      await analyticsModel.incrementPageViews(business.id);

      res.json({
        success: true,
        message: 'View tracked',
      });
    } catch (error) {
      next(error);
    }
  },

  async trackWhatsAppClick(req, res, next) {
    try {
      const { slug } = req.params;

      const business = await businessModel.findBySlug(slug);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      await analyticsModel.incrementWhatsAppClicks(business.id);

      res.json({
        success: true,
        message: 'Click tracked',
      });
    } catch (error) {
      next(error);
    }
  },

  async getServiceWhatsAppLink(req, res, next) {
    try {
      const { slug, serviceId } = req.params;

      const business = await businessModel.findBySlug(slug);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      const service = await serviceModel.findById(serviceId);
      if (!service) {
        throw new AppError('Service not found', 404);
      }

      if (service.business_id !== business.id) {
        throw new AppError('Service does not belong to this business', 400);
      }

      const link = generateWhatsAppLink(business.whatsapp_number, service, business.business_name);

      res.json({
        success: true,
        data: { link },
      });
    } catch (error) {
      next(error);
    }
  },
};

function generateWhatsAppLink(phoneNumber, service, businessName) {
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const message = `Hi ${businessName}, I want to book ${service.service_name} for ₹${service.price}`;
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

export default publicController;
