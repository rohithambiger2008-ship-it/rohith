import { Service } from '../models/Service.js';
import { generateWhatsAppLink } from '../utils/slugGenerator.js';

export const createService = async (req, res, next) => {
  try {
    const { businessId } = req.params;
    const { service_name, description, price, duration } = req.body;

    const service = await Service.create({
      businessId,
      serviceName: service_name,
      description: description || null,
      price,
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
};

export const getServices = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    const services = await Service.findByBusinessId(businessId);

    res.json({
      success: true,
      data: { services },
    });
  } catch (error) {
    next(error);
  }
};

export const updateService = async (req, res, next) => {
  try {
    const { serviceId } = req.params;
    const updates = {};

    const allowedFields = ['service_name', 'description', 'price', 'duration'];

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

    const service = await Service.update(serviceId, updates);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }

    res.json({
      success: true,
      message: 'Service updated successfully',
      data: { service },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    await Service.delete(serviceId);

    res.json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getWhatsAppLink = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findById(serviceId);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }

    const { Business } = await import('../models/Business.js');
    const business = await Business.findById(service.business_id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    const whatsappLink = generateWhatsAppLink(
      business.whatsapp_number,
      service.service_name,
      service.price
    );

    res.json({
      success: true,
      data: {
        whatsappLink,
        service: service.service_name,
        price: service.price,
      },
    });
  } catch (error) {
    next(error);
  }
};
