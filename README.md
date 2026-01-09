# One-Click Business Builder

A full-stack SaaS web application that enables small offline businesses to create professional websites and booking systems instantly.

![One-Click Business Builder](https://via.placeholder.com/1200x600/6366f1/ffffff?text=One-Click+Business+Builder)

## 🚀 Features

- **Instant Website Generation** - Create professional business websites in seconds
- **AI-Powered Content** - Auto-generated tagline, about us, and descriptions using OpenAI
- **WhatsApp Booking System** - Customers can book services directly through WhatsApp
- **Analytics Dashboard** - Track page views and WhatsApp clicks
- **Subscription Management** - Free and Pro plans with Razorpay integration
- **Responsive Design** - Mobile-first design for all devices

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Tech Stack](#tech-stack)

## 🏃 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd one-click-business-builder

# Start all services
docker-compose up -d

# Run migrations
docker-compose exec backend npm run migrate
```

### Option 2: Local Development

```bash
# Clone the repository
git clone <repository-url>
cd one-click-business-builder

# Setup Backend
cd backend
cp .env.example .env
npm install
npm run migrate
npm run dev

# Setup Frontend (in a new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
```

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Docker (optional)
- OpenAI API Key (for AI features)
- Razorpay Account (for payments)

## 🛠️ Installation

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb one_click_business

# Or using Docker
docker run --name postgres14 -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=one_click_business -p 5432:5432 -d postgres:14-alpine
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your configuration

# Run migrations
npm run migrate

# Start development server
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm run dev
```

## 🔧 Environment Variables

### Backend (.env)

```env
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/one_click_business
DB_HOST=localhost
DB_PORT=5432
DB_NAME=one_click_business
DB_USER=postgres
DB_PASSWORD=password

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
PLATFORM_DOMAIN=localhost:5173

# OpenAI
OPENAI_API_KEY=sk-your-openai-api-key

# Razorpay
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
VITE_PLATFORM_DOMAIN=localhost:5173
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

## 📁 Project Structure

```
one-click-business-builder/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Express middleware
│   │   ├── services/        # Business logic services
│   │   └── index.js         # Express app entry
│   ├── migrations/          # Database migrations
│   ├── uploads/             # Uploaded files
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── context/         # React context providers
│   │   ├── hooks/           # Custom hooks
│   │   └── styles/          # Global styles
│   ├── public/              # Static assets
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register new user |
| POST | /api/auth/login | User login |
| POST | /api/auth/logout | User logout |
| POST | /api/auth/refresh | Refresh access token |
| GET | /api/auth/profile | Get user profile |
| POST | /api/auth/password-reset | Request password reset |

### Business Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/businesses | Get user's businesses |
| POST | /api/businesses | Create new business |
| GET | /api/businesses/:id | Get business details |
| PUT | /api/businesses/:id | Update business |
| DELETE | /api/businesses/:id | Delete business |
| GET | /api/businesses/check-slug/:slug | Check slug availability |
| GET | /api/businesses/:id/analytics | Get business analytics |

### Services Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/businesses/:id/services | Get all services |
| POST | /api/businesses/:id/services | Create service |
| PUT | /api/businesses/:id/services/:serviceId | Update service |
| DELETE | /api/businesses/:id/services/:serviceId | Delete service |

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/public/business/:slug | Get public business data |
| POST | /api/public/business/:slug/track-view | Track page view |
| POST | /api/public/business/:slug/track-whatsapp-click | Track WhatsApp click |

## 🚀 Deployment

### Docker Production

```bash
# Build images
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Cloud Deployment

#### Render

1. Connect your GitHub repository
2. Create a PostgreSQL database on Render
3. Add environment variables
4. Deploy both frontend and backend services

#### Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add PostgreSQL plugin
railway add postgresql

# Deploy
railway up
```

### AWS Deployment

1. **EC2**: Set up Ubuntu server with Docker
2. **RDS**: Create PostgreSQL instance
3. **S3**: Store uploaded files
4. **ALB**: Application Load Balancer with HTTPS
5. **Route53**: DNS management

### DigitalOcean

1. Create Droplet with Docker
2. Set up PostgreSQL database
3. Configure firewall rules
4. Deploy with Docker Compose

## 🔐 Security Features

- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting on API endpoints
- CORS configuration
- Helmet security headers
- SQL injection prevention (parameterized queries)
- XSS protection

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📈 Monitoring

- Health check endpoint: `GET /health`
- API documentation: `GET /api/docs`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [OpenAI](https://openai.com/) for AI content generation
- [Razorpay](https://razorpay.com/) for payment processing
- [TailwindCSS](https://tailwindcss.com/) for styling
- [Vite](https://vitejs.dev/) for fast development

## 📞 Support

For support, email support@oneclickbusiness.com or open an issue on GitHub.
