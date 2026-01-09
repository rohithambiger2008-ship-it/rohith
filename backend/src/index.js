import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { config } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import businessRoutes from './routes/businesses.js';
import serviceRoutes from './routes/services.js';
import analyticsRoutes from './routes/analytics.js';
import subscriptionRoutes from './routes/subscriptions.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const uploadsDir = path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsDir));

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    message: 'Too many requests, please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

app.get('/api/ai/generate-content', (req, res, next) => {
  res.json({ success: true, message: 'Use POST to generate AI content' });
});

app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/businesses/:businessId/services', serviceRoutes);
app.use('/api/businesses/:businessId/analytics', analyticsRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/docs', (req, res) => {
  res.json({
    success: true,
    message: 'API Documentation',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/signup': 'Register new user',
        'POST /api/auth/login': 'Login user',
        'POST /api/auth/logout': 'Logout user',
        'POST /api/auth/refresh': 'Refresh token',
        'GET /api/auth/profile': 'Get user profile',
        'POST /api/auth/password-reset': 'Request password reset',
        'POST /api/auth/password-reset/:token': 'Reset password',
      },
      businesses: {
        'GET /api/businesses': 'Get all user businesses',
        'POST /api/businesses': 'Create new business',
        'GET /api/businesses/:id': 'Get business details',
        'PUT /api/businesses/:id': 'Update business',
        'DELETE /api/businesses/:id': 'Delete business',
        'GET /api/businesses/check-slug/:slug': 'Check slug availability',
        'GET /api/businesses/:id/analytics': 'Get analytics',
      },
      services: {
        'GET /api/businesses/:id/services': 'Get all services',
        'POST /api/businesses/:id/services': 'Create service',
        'PUT /api/businesses/:id/services/:serviceId': 'Update service',
        'DELETE /api/businesses/:id/services/:serviceId': 'Delete service',
      },
      subscriptions: {
        'POST /api/subscriptions/create-order': 'Create payment order',
        'POST /api/subscriptions/verify-payment': 'Verify payment',
        'GET /api/subscriptions/:id': 'Get subscription',
        'POST /api/subscriptions/:id/cancel': 'Cancel subscription',
      },
      public: {
        'GET /api/public/business/:slug': 'Get public business data',
        'POST /api/public/business/:slug/track-view': 'Track page view',
        'POST /api/public/business/:slug/track-whatsapp-click': 'Track WhatsApp click',
      },
      admin: {
        'POST /api/admin/login': 'Admin login',
        'GET /api/admin/stats': 'Platform stats',
        'GET /api/admin/businesses': 'All businesses',
        'GET /api/admin/users': 'All users',
      },
    },
  });
});

app.use(notFound);
app.use(errorHandler);

const startServer = () => {
  app.listen(config.port, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 One-Click Business Builder API Server                ║
║                                                           ║
║   Environment: ${config.nodeEnv.padEnd(40)}║
║   Port: ${String(config.port).padEnd(47)}║
║   Frontend: ${config.frontendUrl.padEnd(42)}║
║                                                           ║
║   Health Check: ${`${config.backendUrl}/health`.padEnd(39)}║
║   API Docs: ${`${config.backendUrl}/api/docs`.padEnd(40)}║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    `);
  });
};

startServer();

export default app;
