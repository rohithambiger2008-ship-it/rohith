import { Business } from '../models/Business.js';

export const validateBusinessOwnership = async (req, res, next) => {
  try {
    const businessId = req.params.businessId || req.body.businessId;
    const userId = req.user.userId;

    const business = await Business.findById(businessId);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    if (business.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this business',
      });
    }

    req.business = business;
    next();
  } catch (error) {
    next(error);
  }
};

export const validatePlanLimits = async (req, res, next) => {
  try {
    const business = req.business;
    
    if (business.plan === 'free') {
      const { Service } = await import('../models/Service.js');
      const serviceCount = await Service.countByBusinessId(business.id);
      
      if (serviceCount >= 5) {
        return res.status(403).json({
          success: false,
          message: 'Free plan limited to 5 services. Please upgrade to Pro plan.',
        });
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

export const validateProAccess = (req, res, next) => {
  const business = req.business;
  
  if (business.plan !== 'pro') {
    return res.status(403).json({
      success: false,
      message: 'This feature is only available for Pro plan subscribers',
    });
  }
  
  next();
};
