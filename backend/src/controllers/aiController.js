import { aiService } from '../services/aiService.js';
import { AppError } from '../middleware/errorHandler.js';

export const aiController = {
  async generateContent(req, res, next) {
    try {
      const { type, businessName, category, city, userInput } = req.body;

      if (!businessName || !category || !city) {
        throw new AppError('Business name, category, and city are required', 400);
      }

      const validTypes = ['tagline', 'aboutUs', 'description', 'socialBio', 'all'];
      if (!validTypes.includes(type)) {
        throw new AppError('Invalid content type', 400);
      }

      if (type === 'all') {
        const content = await aiService.generateAllContent(businessName, category, city, userInput);
        res.json({
          success: true,
          data: content,
        });
      } else {
        const methodMap = {
          tagline: 'generateTagline',
          aboutUs: 'generateAboutUs',
          description: 'generateDescription',
          socialBio: 'generateSocialBio',
        };

        const content = await aiService[methodMap[type]](businessName, category, city, userInput);
        res.json({
          success: true,
          data: { [type]: content },
        });
      }
    } catch (error) {
      next(error);
    }
  },

  async regenerateTagline(req, res, next) {
    try {
      const { businessName, category, city } = req.body;

      if (!businessName || !category || !city) {
        throw new AppError('Business name, category, and city are required', 400);
      }

      const tagline = await aiService.generateTagline(businessName, category, city);

      res.json({
        success: true,
        data: { tagline },
      });
    } catch (error) {
      next(error);
    }
  },

  async regenerateAboutUs(req, res, next) {
    try {
      const { businessName, category, city, userInput } = req.body;

      if (!businessName || !category || !city) {
        throw new AppError('Business name, category, and city are required', 400);
      }

      const aboutUs = await aiService.generateAboutUs(businessName, category, city, userInput);

      res.json({
        success: true,
        data: { aboutUs },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default aiController;
