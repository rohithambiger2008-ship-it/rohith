import { Analytics } from '../models/Analytics.js';

export const getAnalytics = async (req, res, next) => {
  try {
    const { businessId } = req.params;
    const { days = 30 } = req.query;

    const analytics = await Analytics.getByBusinessId(businessId, parseInt(days));
    const totals = await Analytics.getTotalStats(businessId);

    res.json({
      success: true,
      data: {
        analytics,
        totals,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getDailyAnalytics = async (req, res, next) => {
  try {
    const { businessId } = req.params;
    const { start_date, end_date } = req.query;

    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'start_date and end_date are required',
      });
    }

    const analytics = await Analytics.getDateRange(businessId, start_date, end_date);

    res.json({
      success: true,
      data: { analytics },
    });
  } catch (error) {
    next(error);
  }
};

export const trackPageView = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    await Analytics.recordPageView(businessId);

    res.json({
      success: true,
      message: 'Page view tracked',
    });
  } catch (error) {
    next(error);
  }
};

export const trackWhatsAppClick = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    await Analytics.recordWhatsAppClick(businessId);

    res.json({
      success: true,
      message: 'WhatsApp click tracked',
    });
  } catch (error) {
    next(error);
  }
};
