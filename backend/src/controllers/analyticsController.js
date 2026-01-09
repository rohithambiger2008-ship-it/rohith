import analyticsModel from '../models/Analytics.js';
import businessModel from '../models/Business.js';
import { AppError } from '../middleware/errorHandler.js';

export const analyticsController = {
  async getAnalytics(req, res, next) {
    try {
      const { businessId } = req.params;
      const days = parseInt(req.query.days || '30', 10);

      const business = await businessModel.findById(businessId);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      const totalViews = await analyticsModel.getTotalViews(businessId);
      const totalClicks = await analyticsModel.getTotalClicks(businessId);
      const dailyBreakdown = await analyticsModel.getDailyBreakdown(businessId, days);

      const pageViewsTrend = dailyBreakdown.map((d) => ({
        date: d.date,
        views: d.page_views,
      }));

      const whatsappClicksTrend = dailyBreakdown.map((d) => ({
        date: d.date,
        clicks: d.whatsapp_clicks,
      }));

      res.json({
        success: true,
        data: {
          totalViews,
          totalClicks,
          pageViewsTrend,
          whatsappClicksTrend,
          dailyBreakdown,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async getDailyBreakdown(req, res, next) {
    try {
      const { businessId } = req.params;
      const days = parseInt(req.query.days || '30', 10);

      const breakdown = await analyticsModel.getDailyBreakdown(businessId, days);

      res.json({
        success: true,
        data: { breakdown },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default analyticsController;
