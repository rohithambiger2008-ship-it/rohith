import userModel from '../models/User.js';
import { generateTokens, verifyRefreshToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const authController = {
  async signup(req, res, next) {
    try {
      const { email, password } = req.body;

      const existingUser = await userModel.findByEmail(email);
      if (existingUser) {
        throw new AppError('Email already registered', 409);
      }

      const user = await userModel.create({ email, password });
      const { accessToken, refreshToken } = generateTokens(user);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: { id: user.id, email: user.email },
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const rememberMe = req.body.rememberMe || false;

      const user = await userModel.findByEmail(email);
      if (!user) {
        throw new AppError('Invalid email or password', 401);
      }

      const bcrypt = await import('bcryptjs');
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      if (!isValidPassword) {
        throw new AppError('Invalid email or password', 401);
      }

      const { accessToken, refreshToken } = generateTokens(user);

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: { id: user.id, email: user.email },
          accessToken,
          refreshToken,
          expiresIn: rememberMe ? '7d' : '15m',
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async logout(req, res, next) {
    try {
      res.json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  async refresh(req, res, next) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError('Refresh token required', 400);
      }

      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) {
        throw new AppError('Invalid or expired refresh token', 401);
      }

      const user = await userModel.findById(decoded.id);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      const tokens = generateTokens(user);

      res.json({
        success: true,
        data: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async getProfile(req, res, next) {
    try {
      const user = await userModel.findById(req.user.id);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      res.json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },

  async requestPasswordReset(req, res, next) {
    try {
      const { email } = req.body;

      const user = await userModel.findByEmail(email);
      if (!user) {
        return res.json({
          success: true,
          message: 'If an account exists, a password reset email will be sent',
        });
      }

      const jwt = await import('jsonwebtoken');
      const resetToken = jwt.default.sign(
        { id: user.id, type: 'password_reset' },
        process.env.JWT_SECRET || 'default-secret',
        { expiresIn: '1h' }
      );

      const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

      const emailService = await import('./emailService.js');
      await emailService.default.sendPasswordResetEmail(email, resetLink);

      res.json({
        success: true,
        message: 'If an account exists, a password reset email will be sent',
      });
    } catch (error) {
      next(error);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body;

      const jwt = await import('jsonwebtoken');
      const decoded = jwt.default.verify(token, process.env.JWT_SECRET || 'default-secret');

      if (decoded.type !== 'password_reset') {
        throw new AppError('Invalid reset token', 400);
      }

      await userModel.updatePassword(decoded.id, password);

      res.json({
        success: true,
        message: 'Password reset successful',
      });
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        next(new AppError('Invalid or expired reset token', 400));
      } else {
        next(error);
      }
    }
  },
};

export default authController;
