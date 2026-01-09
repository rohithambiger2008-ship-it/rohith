import serviceModel from '../models/Service.js';
import businessModel from '../models/Business.js';
import { AppError } from '../middleware/errorHandler.js';
import subscriptionModel from '../models/Subscription.js';
import analyticsModel from '../models/Analytics.js';

export const serviceController = {
  async create(req, res, next) {
    try {
      const { businessId } = req.params;
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      const existingServices = await serviceModel.findByBusinessId(businessId);
      if (existingServices.length >= 10 && business.plan !== 'pro') {
        throw new AppError('Free plan allows maximum 10 services. Upgrade to Pro for unlimited services.', 400);
      }

      const { serviceName, description, price, duration } = req.body;
      const service = await serviceModel.create({
        businessId,
        serviceName,
        description,
        price: parseFloat(price),
        duration: duration || null,
      });

      res.status(201).json({
        success: true,
        message: 'Service created successfully',
        data: { service },
      });
    } catch (error) {
      next(error);
    }
  },

  async getAll(req, res, next) {
    try {
      const { businessId } = req.params;
      const services = await serviceModel.findByBusinessId(businessId);

      const business = await businessModel.findById(businessId);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      const subscription = await subscriptionModel.findByBusinessId(businessId);
      const isPro = business.plan === 'pro' || (subscription && subscription.status === 'active');

      const servicesWithLinks = services.map((service) => ({
        ...service,
        whatsappLink: generateWhatsAppLink(business.whatsapp_number, service, business.business_name),
        isPro,
      }));

      res.json({
        success: true,
        data: { services: servicesWithLinks, isPro },
      });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { businessId, serviceId } = req.params;
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      const service = await serviceModel.findById(serviceId);
      if (!service) {
        throw new AppError('Service not found', 404);
      }

      if (service.business_id !== parseInt(businessId, 10)) {
        throw new AppError('Service does not belong to this business', 400);
      }

      const updates = req.body;
      if (updates.price) {
        updates.price = parseFloat(updates.price);
      }

      const updatedService = await serviceModel.update(serviceId, updates);

      res.json({
        success: true,
        message: 'Service updated successfully',
        data: { service: updatedService },
      });
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      const { businessId, serviceId } = req.params;
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      const service = await serviceModel.findById(serviceId);
      if (!service) {
        throw new AppError('Service not found', 404);
      }

      if (service.business_id !== parseInt(businessId, 10)) {
        throw new AppError('Service does not belong to this business', 400);
      }

      await serviceModel.delete(serviceId);

      res.json({
        success: true,
        message: 'Service deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  async getWhatsAppLink(req, res, next) {
    try {
      const { serviceId } = req.params;
      const service = await serviceModel.getServiceWithBusiness(serviceId);

      if (!service) {
        throw new AppError('Service not found', 404);
      }

      const link = generateWhatsAppLink(service.whatsapp_number, service, service.business_name);

      res.json({
        success: true,
        data: { whatsappLink: link },
      });
    } catch (error) {
      next(error);
    }
  },

  async trackWhatsAppClick(req, res, next) {
    try {
      const { businessSlug } = req.params;
      const { serviceId } = req.body;

      const business = await businessModel.findBySlug(businessSlug);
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
};

function generateWhatsAppLink(phoneNumber, service, businessName) {
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const message = `Hi ${businessName}, I want to book ${service.serviceName} for ₹${service.price}`;
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

export default serviceController;
