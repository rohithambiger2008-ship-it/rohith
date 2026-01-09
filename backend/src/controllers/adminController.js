import bcrypt from 'bcrypt';
import { query } from '../config/database.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { Analytics } from '../models/Analytics.js';
import { Subscription } from '../models/Subscription.js';
import { generateAccessToken } from '../utils/jwt.js';

export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await query(
      'SELECT * FROM admin_users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const admin = result.rows[0];
    const isValid = await bcrypt.compare(password, admin.password_hash);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const token = generateAccessToken({
      userId: admin.id,
      email: admin.email,
      isAdmin: true,
    });

    res.json({
      success: true,
      data: {
        admin: {
          id: admin.id,
          email: admin.email,
        },
        accessToken: token,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      'INSERT INTO admin_users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, passwordHash]
    );

    res.status(201).json({
      success: true,
      data: { admin: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBusinesses = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, category, plan, is_active } = req.query;
    const offset = (page - 1) * limit;

    const filters = {};
    if (category) filters.category = category;
    if (plan) filters.plan = plan;
    if (is_active !== undefined) filters.is_active = is_active === 'true';

    const businesses = await Business.getAll(parseInt(limit), offset, filters);
    const total = await Business.count(filters);

    res.json({
      success: true,
      data: {
        businesses,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const users = await User.getAll(parseInt(limit), offset);
    const total = await User.count();

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.count();
    const totalBusinesses = await Business.count();
    const analyticsStats = await Analytics.getPlatformStats();
    const totalRevenue = await Subscription.getTotalRevenue();
    const revenueByMonth = await Subscription.getRevenueByMonth();

    const proPlanCount = await Business.count({ plan: 'pro' });
    const freePlanCount = await Business.count({ plan: 'free' });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalBusinesses,
        proPlanCount,
        freePlanCount,
        totalRevenue,
        revenueByMonth,
        totalPageViews: analyticsStats.total_page_views || 0,
        totalWhatsAppClicks: analyticsStats.total_whatsapp_clicks || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const toggleBusinessStatus = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    const business = await Business.toggleStatus(businessId);

    res.json({
      success: true,
      message: `Business ${business.is_active ? 'activated' : 'deactivated'} successfully`,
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
