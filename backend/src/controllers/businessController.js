import businessModel from '../models/Business.js';
import serviceModel from '../models/Service.js';
import analyticsModel from '../models/Analytics.js';
import subscriptionModel from '../models/Subscription.js';
import { aiService } from '../services/aiService.js';
import { AppError } from '../middleware/errorHandler.js';
import config from '../config/env.js';

const generateSlug = (name, city) => {
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const citySlug = city.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return `${baseSlug}-${citySlug}`;
};

export const businessController = {
  async create(req, res, next) {
    try {
      const userId = req.user.id;
      const {
        businessName,
        category,
        city,
        phone,
        whatsappNumber,
        address,
        services,
        userInput,
      } = req.body;

      const existingBusinesses = await businessModel.findByUserId(userId);
      if (existingBusinesses.length >= 3) {
        throw new AppError('Maximum 3 businesses per account', 400);
      }

      let logoUrl = null;
      if (req.file) {
        logoUrl = `/uploads/${req.file.filename}`;
      }

      const websiteSlug = generateSlug(businessName, city);

      const slugCheck = await businessModel.checkSlugExists(websiteSlug);
      if (slugCheck) {
        throw new AppError('Business name + city combination already exists. Please try a different business name or city.', 409);
      }

      const [tagline, aboutUs, description] = await Promise.all([
        aiService.generateTagline(businessName, category, city),
        aiService.generateAboutUs(businessName, category, city, userInput),
        aiService.generateDescription(businessName, category, city),
      ]);

      const business = await businessModel.create({
        userId,
        businessName,
        category,
        city,
        phone,
        whatsappNumber: whatsappNumber || phone,
        address,
        logoUrl,
        websiteSlug,
        tagline,
        aboutUs,
        description,
      });

      if (services && Array.isArray(services) && services.length > 0) {
        for (const service of services) {
          if (service.serviceName && service.price !== undefined) {
            await serviceModel.create({
              businessId: business.id,
              serviceName: service.serviceName,
              description: service.description || '',
              price: parseFloat(service.price),
              duration: service.duration || null,
            });
          }
        }
      }

      const businessWithServices = await businessModel.findById(business.id);
      const allServices = await serviceModel.findByBusinessId(business.id);

      res.status(201).json({
        success: true,
        message: 'Business created successfully',
        data: {
          business: businessWithServices,
          services: allServices,
          websiteUrl: `https://${websiteSlug}.${config.platformDomain}`,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const business = await businessModel.findById(req.params.businessId);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized to access this business', 403);
      }

      const services = await serviceModel.findByBusinessId(business.id);
      const subscription = await subscriptionModel.findByBusinessId(business.id);

      res.json({
        success: true,
        data: {
          business,
          services,
          subscription,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async getMyBusinesses(req, res, next) {
    try {
      const businesses = await businessModel.findByUserId(req.user.id);
      const businessesWithData = await Promise.all(
        businesses.map(async (business) => {
          const services = await serviceModel.findByBusinessId(business.id);
          const subscription = await subscriptionModel.findByBusinessId(business.id);
          const totalViews = await analyticsModel.getTotalViews(business.id);
          const totalClicks = await analyticsModel.getTotalClicks(business.id);
          return {
            ...business,
            servicesCount: services.length,
            subscription,
            analytics: { totalViews, totalClicks },
          };
        })
      );

      res.json({
        success: true,
        data: { businesses: businessesWithData },
      });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const businessId = req.params.businessId;
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized to update this business', 403);
      }

      const updates = req.body;

      if (req.file) {
        updates.logoUrl = `/uploads/${req.file.filename}`;
      }

      if (updates.businessName || updates.city) {
        const newName = updates.businessName || business.business_name;
        const newCity = updates.city || business.city;
        const newSlug = generateSlug(newName, newCity);

        if (newSlug !== business.website_slug) {
          const slugCheck = await businessModel.checkSlugExists(newSlug);
          if (slugCheck) {
            throw new AppError('Business name + city combination already exists', 409);
          }
          updates.websiteSlug = newSlug;
        }
      }

      if (updates.businessName || updates.category || updates.city) {
        const tagline = await aiService.generateTagline(
          updates.businessName || business.business_name,
          updates.category || business.category,
          updates.city || business.city
        );
        updates.tagline = tagline;
      }

      const updatedBusiness = await businessModel.update(businessId, updates);

      res.json({
        success: true,
        message: 'Business updated successfully',
        data: { business: updatedBusiness },
      });
    } catch (error) {
      next(error);
    }
  },

  async checkSlug(req, res, next) {
    try {
      const { slug } = req.params;
      const existing = await businessModel.checkSlugExists(slug);

      res.json({
        success: true,
        data: { available: !existing },
      });
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      const businessId = req.params.businessId;
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized to delete this business', 403);
      }

      await businessModel.delete(businessId);

      res.json({
        success: true,
        message: 'Business deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  async getAnalytics(req, res, next) {
    try {
      const businessId = req.params.businessId;
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      const subscription = await subscriptionModel.findByBusinessId(businessId);
      if (business.plan !== 'pro' && (!subscription || subscription.status !== 'active')) {
        throw new AppError('Analytics available for Pro plan only', 403);
      }

      const days = parseInt(req.query.days || '30', 10);
      const analytics = await analyticsModel.findByBusinessId(businessId, days);
      const dailyBreakdown = await analyticsModel.getDailyBreakdown(businessId, days);
      const totalViews = await analyticsModel.getTotalViews(businessId);
      const totalClicks = await analyticsModel.getTotalClicks(businessId);

      res.json({
        success: true,
        data: {
          totalViews,
          totalClicks,
          analytics,
          dailyBreakdown,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default businessController;
