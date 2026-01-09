# One-Click Business Builder

A full-stack SaaS web application that enables small offline businesses to create professional websites and booking systems instantly. Built with React, Node.js, Express, and PostgreSQL.

## Features

- 🤖 **AI-Powered Content Generation** - Automatically generate business descriptions, taglines, and content using OpenAI
- ⚡ **Instant Website Creation** - Create and launch professional business websites in minutes
- 📱 **WhatsApp Booking Integration** - Built-in WhatsApp booking system for easy customer communication
- 📊 **Analytics Dashboard** - Track page views and customer engagement (Pro plan)
- 💳 **Payment Integration** - Razorpay integration for subscription management
- 🎨 **Responsive Design** - Mobile-friendly design for all pages
- 🔒 **Secure Authentication** - JWT-based authentication with bcrypt password hashing

## Tech Stack

### Frontend
- React 18
- Vite
- TailwindCSS
- React Router v6
- Axios

### Backend
- Node.js 18+
- Express.js
- PostgreSQL 14+
- JWT Authentication
- OpenAI API
- Razorpay

### DevOps
- Docker & Docker Compose
- Nginx
- PostgreSQL

## Project Structure

```
one-click-business-builder/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Custom middleware
│   │   ├── services/        # Business logic services
│   │   ├── utils/           # Utility functions
│   │   └── migrations/      # Database migrations
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── context/         # React context
│   │   └── styles/          # CSS styles
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL 14+ (for local development without Docker)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd one-click-business-builder
```

2. **Set up environment variables**

Backend (.env in backend directory):
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration
```

Frontend (.env in frontend directory):
```bash
cp frontend/.env.example frontend/.env
# Edit frontend/.env with your configuration
```

3. **Run with Docker Compose**
```bash
docker-compose up -d
```

This will start:
- PostgreSQL database on port 5432
- Backend API on port 5000
- Frontend application on port 5173

4. **Run database migrations**
```bash
docker-compose exec backend npm run migrate
```

5. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

### Local Development (Without Docker)

#### Backend Setup

```bash
cd backend
npm install

# Set up PostgreSQL database
createdb oneclickbusiness

# Run migrations
npm run migrate

# Start development server
npm run dev
```

#### Frontend Setup

```bash
cd frontend
npm install

# Start development server
npm run dev
```

## API Documentation

### Authentication Endpoints

- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/profile` - Get user profile

### Business Management

- `POST /api/businesses` - Create new business
- `GET /api/businesses` - Get user's businesses
- `GET /api/businesses/:businessId` - Get business details
- `PUT /api/businesses/:businessId` - Update business
- `DELETE /api/businesses/:businessId` - Delete business

### Services Management

- `POST /api/services/:businessId` - Create service
- `GET /api/services/:businessId` - Get all services
- `PUT /api/services/:businessId/:serviceId` - Update service
- `DELETE /api/services/:businessId/:serviceId` - Delete service

### Public API

- `GET /api/public/business/:slug` - Get public business data
- `POST /api/public/business/:slug/track-view` - Track page view
- `POST /api/public/business/:slug/track-whatsapp-click` - Track WhatsApp click

### Analytics (Pro Plan Only)

- `GET /api/analytics/:businessId` - Get business analytics
- `GET /api/analytics/:businessId/daily` - Get daily analytics

### Subscriptions

- `POST /api/subscriptions/create-order` - Create subscription order
- `POST /api/subscriptions/verify-payment` - Verify payment
- `GET /api/subscriptions/:businessId` - Get subscription details
- `POST /api/subscriptions/:businessId/cancel` - Cancel subscription

### Admin Panel

- `POST /api/admin/login` - Admin login
- `GET /api/admin/businesses` - List all businesses
- `GET /api/admin/users` - List all users
- `GET /api/admin/analytics` - Platform analytics
- `PUT /api/admin/businesses/:businessId/toggle-status` - Toggle business status
- `DELETE /api/admin/businesses/:businessId` - Delete business

## Database Schema

### Users Table
```sql
- id (SERIAL PRIMARY KEY)
- email (VARCHAR UNIQUE)
- password_hash (VARCHAR)
- created_at, updated_at (TIMESTAMP)
```

### Businesses Table
```sql
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER FK)
- business_name (VARCHAR)
- category (VARCHAR)
- city (VARCHAR)
- phone, whatsapp_number (VARCHAR)
- address (TEXT)
- website_slug (VARCHAR UNIQUE)
- logo_url (TEXT)
- tagline, about_us, description (TEXT)
- plan (VARCHAR: 'free'/'pro')
- is_active (BOOLEAN)
- created_at, updated_at (TIMESTAMP)
```

### Services Table
```sql
- id (SERIAL PRIMARY KEY)
- business_id (INTEGER FK)
- service_name (VARCHAR)
- description (TEXT)
- price (DECIMAL)
- duration (INTEGER)
- is_active (BOOLEAN)
- created_at, updated_at (TIMESTAMP)
```

### Analytics Table
```sql
- id (SERIAL PRIMARY KEY)
- business_id (INTEGER FK)
- page_views (INTEGER)
- whatsapp_clicks (INTEGER)
- date (DATE)
- created_at (TIMESTAMP)
```

### Subscriptions Table
```sql
- id (SERIAL PRIMARY KEY)
- business_id (INTEGER FK)
- plan_type (VARCHAR: 'free'/'pro')
- razorpay_subscription_id, razorpay_order_id, razorpay_payment_id (VARCHAR)
- status (VARCHAR)
- start_date, end_date (TIMESTAMP)
- amount (DECIMAL)
- created_at, updated_at (TIMESTAMP)
```

## Deployment

### Docker Production Deployment

1. **Build production images**
```bash
docker-compose -f docker-compose.prod.yml build
```

2. **Push to container registry**
```bash
docker tag ocbb-backend:latest registry.example.com/ocbb-backend:latest
docker push registry.example.com/ocbb-backend:latest
```

3. **Deploy to cloud platform** (AWS, GCP, DigitalOcean, etc.)

### Environment Variables for Production

Ensure all environment variables are properly set:

```bash
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/dbname
JWT_SECRET=<strong-secret-key>
OPENAI_API_KEY=<your-openai-key>
RAZORPAY_KEY_ID=<your-razorpay-key>
RAZORPAY_KEY_SECRET=<your-razorpay-secret>
FRONTEND_URL=https://yourdomain.com
BACKEND_URL=https://api.yourdomain.com
PLATFORM_DOMAIN=yourdomain.com
```

### Cloudflare Setup

1. Point your domain to your server IP
2. Enable SSL/TLS (Full or Full Strict)
3. Set up page rules for caching
4. Configure firewall rules for API protection

## Features by Plan

### Free Plan
- Professional business website
- Up to 5 services
- WhatsApp booking integration
- AI-generated content
- Basic support

### Pro Plan (₹999/month)
- Everything in Free plan
- Unlimited services
- Analytics dashboard
- Page view tracking
- WhatsApp click tracking
- Custom branding options
- Priority support

## Business Categories Supported

- Salons & Spas
- Bakeries & Cafes
- Gyms & Fitness Centers
- Retail Shops
- Tutoring Services
- Clinics & Healthcare
- Restaurants
- And many more...

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- SQL injection prevention
- XSS protection
- Rate limiting
- CORS configuration
- Secure headers with Helmet
- Input validation and sanitization

## Performance Optimizations

- Database connection pooling
- Query optimization with indexes
- Redis caching (optional)
- CDN integration ready
- Lazy loading of components
- Image optimization
- Gzip compression

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps

# View logs
docker-compose logs postgres

# Restart services
docker-compose restart
```

### Port Already in Use
```bash
# Change ports in docker-compose.yml or .env file
# Or stop conflicting services
```

### Migration Errors
```bash
# Reset database (WARNING: This will delete all data)
docker-compose down -v
docker-compose up -d
docker-compose exec backend npm run migrate
```

## License

MIT License - see LICENSE file for details

## Support

For support, email support@oneclickbuilder.com or open an issue in the repository.

## Roadmap

- [ ] Email notifications
- [ ] SMS integration
- [ ] Multiple business support per user
- [ ] Custom domain mapping
- [ ] Advanced analytics
- [ ] API rate limiting per plan
- [ ] Mobile app
- [ ] Multi-language support
- [ ] Payment gateway alternatives
- [ ] Social media integration

## Acknowledgments

- OpenAI for AI content generation
- Razorpay for payment processing
- TailwindCSS for styling
- React and Node.js communities
