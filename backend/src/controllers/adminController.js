import pool from '../config/database.js';
import adminModel from '../models/AdminUser.js';
import userModel from '../models/User.js';
import businessModel from '../models/Business.js';
import analyticsModel from '../models/Analytics.js';
import subscriptionModel from '../models/Subscription.js';
import { generateAdminTokens, verifyRefreshToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const adminController = {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const admin = await adminModel.findByEmail(email);
      if (!admin) {
        throw new AppError('Invalid credentials', 401);
      }

      const bcrypt = await import('bcryptjs');
      const isValidPassword = await bcrypt.compare(password, admin.password_hash);
      if (!isValidPassword) {
        throw new AppError('Invalid credentials', 401);
      }

      const { accessToken, refreshToken } = generateAdminTokens(admin);

      res.json({
        success: true,
        message: 'Admin login successful',
        data: {
          admin: { id: admin.id, email: admin.email },
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async getStats(req, res, next) {
    try {
      const stats = await analyticsModel.getPlatformStats();

      res.json({
        success: true,
        data: { stats },
      });
    } catch (error) {
      next(error);
    }
  },

  async getAllBusinesses(req, res, next) {
    try {
      const { category, city, plan, active } = req.query;
      const filters = {};

      if (category) filters.category = category;
      if (city) filters.city = city;
      if (plan) filters.plan = plan;
      if (active !== undefined) filters.active = active === 'true';

      const businesses = await businessModel.getAll(filters);

      res.json({
        success: true,
        data: { businesses },
      });
    } catch (error) {
      next(error);
    }
  },

  async getAllUsers(req, res, next) {
    try {
      const result = await pool.query(
        `SELECT id, email, created_at, updated_at FROM users ORDER BY created_at DESC`
      );

      res.json({
        success: true,
        data: { users: result.rows },
      });
    } catch (error) {
      next(error);
    }
  },

  async toggleBusinessStatus(req, res, next) {
    try {
      const { businessId } = req.params;
      const { isActive } = req.body;

      const business = await businessModel.findById(businessId);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      const updatedBusiness = await businessModel.toggleStatus(businessId, isActive);

      res.json({
        success: true,
        message: `Business ${isActive ? 'activated' : 'deactivated'} successfully`,
        data: { business: updatedBusiness },
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteBusiness(req, res, next) {
    try {
      const { businessId } = req.params;

      const business = await businessModel.findById(businessId);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      await businessModel.delete(businessId);

      res.json({
        success: true,
        message: 'Business and all associated data deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  async getAnalytics(req, res, next) {
    try {
      const stats = await analyticsModel.getPlatformStats();

      const businesses = await businessModel.getAll({});
      const recentBusinesses = businesses.slice(0, 5);
      const recentUsers = await pool.query(
        `SELECT id, email, created_at FROM users ORDER BY created_at DESC LIMIT 5`
      );

      res.json({
        success: true,
        data: {
          stats,
          recentBusinesses,
          recentUsers: recentUsers.rows,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default adminController;
