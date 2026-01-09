import { Business } from '../models/Business.js';
import { Service } from '../models/Service.js';
import { generateUniqueSlug } from '../utils/slugGenerator.js';
import { generateBusinessContent } from '../services/aiService.js';
import { query } from '../config/database.js';

export const createBusiness = async (req, res, next) => {
  try {
    const {
      business_name,
      category,
      city,
      phone,
      whatsapp_number,
      address,
      logo_url,
      services,
    } = req.body;

    const userId = req.user.userId;

    const existingBusinesses = await Business.findByUserId(userId);
    if (existingBusinesses.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'User already has a business. Only one business per account is allowed.',
      });
    }

    const websiteSlug = await generateUniqueSlug(
      business_name,
      city,
      (slug) => query('SELECT id FROM businesses WHERE website_slug = $1', [slug])
    );

    const aiContent = await generateBusinessContent(business_name, category, city);

    const business = await Business.create({
      userId,
      businessName: business_name,
      category,
      city,
      phone,
      whatsappNumber: whatsapp_number,
      address: address || null,
      websiteSlug,
      logoUrl: logo_url || null,
      tagline: aiContent.tagline,
      aboutUs: aiContent.aboutUs,
      description: aiContent.description,
    });

    if (services && Array.isArray(services) && services.length > 0) {
      for (const service of services) {
        await Service.create({
          businessId: business.id,
          serviceName: service.service_name,
          description: service.description || null,
          price: service.price,
          duration: service.duration || null,
        });
      }
    }

    const createdServices = await Service.findByBusinessId(business.id);

    res.status(201).json({
      success: true,
      message: 'Business created successfully',
      data: {
        business,
        services: createdServices,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getBusiness = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    const business = await Business.findById(businessId);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    if (business.user_id !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this business',
      });
    }

    const services = await Service.findByBusinessId(businessId);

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
};

export const getUserBusinesses = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const businesses = await Business.findByUserId(userId);

    const businessesWithServices = await Promise.all(
      businesses.map(async (business) => {
        const services = await Service.findByBusinessId(business.id);
        return {
          ...business,
          services,
        };
      })
    );

    res.json({
      success: true,
      data: { businesses: businessesWithServices },
    });
  } catch (error) {
    next(error);
  }
};

export const updateBusiness = async (req, res, next) => {
  try {
    const { businessId } = req.params;
    const updates = {};

    const allowedFields = [
      'business_name',
      'category',
      'city',
      'phone',
      'whatsapp_number',
      'address',
      'logo_url',
      'tagline',
      'about_us',
      'description',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update',
      });
    }

    const business = await Business.update(businessId, updates);

    res.json({
      success: true,
      message: 'Business updated successfully',
      data: { business },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBusiness = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    await Business.delete(businessId);

    res.json({
      success: true,
      message: 'Business deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const checkSlugAvailability = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const isAvailable = await Business.checkSlugAvailable(slug);

    res.json({
      success: true,
      data: { available: isAvailable },
    });
  } catch (error) {
    next(error);
  }
};
