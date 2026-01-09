import { generateBusinessContent, generateServiceDescription } from '../services/aiService.js';

export const generateContent = async (req, res, next) => {
  try {
    const { business_name, category, city } = req.body;

    if (!business_name || !category || !city) {
      return res.status(400).json({
        success: false,
        message: 'business_name, category, and city are required',
      });
    }

    const content = await generateBusinessContent(business_name, category, city);

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
};

export const generateServiceDesc = async (req, res, next) => {
  try {
    const { service_name, category } = req.body;

    if (!service_name || !category) {
      return res.status(400).json({
        success: false,
        message: 'service_name and category are required',
      });
    }

    const description = await generateServiceDescription(service_name, category);

    res.json({
      success: true,
      data: { description },
    });
  } catch (error) {
    next(error);
  }
};
