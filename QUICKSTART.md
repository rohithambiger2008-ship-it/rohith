# Quick Start Guide

## Prerequisites
- Docker and Docker Compose installed
- Git installed

## Steps

### 1. Clone the Repository
```bash
git clone <repository-url>
cd one-click-business-builder
```

### 2. Configure Environment Variables

**Backend Configuration:**
Edit `backend/.env` file with your credentials:
```bash
# Required for AI features
OPENAI_API_KEY=your_openai_api_key

# Required for payments
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Optional: Change default database credentials
DB_USER=postgres
DB_PASSWORD=postgres
```

**Frontend Configuration:**
Edit `frontend/.env` file:
```bash
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 3. Start the Application

**Option A: Using Docker (Recommended)**
```bash
# Start all services
docker-compose up -d

# Wait for services to start (about 30 seconds)
sleep 30

# Run database migrations
docker-compose exec backend npm run migrate
```

**Option B: Using Setup Script**
```bash
chmod +x setup.sh
./setup.sh
```

### 4. Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/health

### 5. Create Your First Business

1. Go to http://localhost:5173
2. Click "Sign Up" and create an account
3. Fill in the onboarding form with your business details
4. Add your services
5. Click "Create Business"
6. Your website will be generated at: http://localhost:5173/your-business-slug

### 6. Optional: Create Admin Account

```bash
# Connect to backend container
docker-compose exec backend sh

# Use Node.js console
node

# Create admin (in Node console)
const bcrypt = require('bcrypt');
const { query } = require('./src/config/database.js');

const email = 'admin@example.com';
const password = 'admin123';
const hash = await bcrypt.hash(password, 10);
await query('INSERT INTO admin_users (email, password_hash) VALUES ($1, $2)', [email, hash]);
console.log('Admin created!');
```

## Troubleshooting

### Database Connection Error
```bash
# Check if PostgreSQL is running
docker-compose ps

# Restart PostgreSQL
docker-compose restart postgres
```

### Port Already in Use
```bash
# Check what's using the port
lsof -i :5173  # For frontend
lsof -i :5000  # For backend
lsof -i :5432  # For database

# Stop the conflicting service or change ports in docker-compose.yml
```

### Clear All Data and Start Fresh
```bash
# WARNING: This deletes all data
docker-compose down -v
docker-compose up -d
sleep 30
docker-compose exec backend npm run migrate
```

## Testing the Application

### 1. Test Authentication
```bash
# Sign up
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### 2. Test Business Creation
```bash
# Create business (replace TOKEN with your JWT token)
curl -X POST http://localhost:5000/api/businesses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "business_name": "Test Salon",
    "category": "Salon",
    "city": "Mumbai",
    "phone": "9876543210",
    "whatsapp_number": "919876543210",
    "services": [
      {
        "service_name": "Haircut",
        "price": 500,
        "description": "Professional haircut"
      }
    ]
  }'
```

### 3. Access Public Website
After creating a business, access it at:
```
http://localhost:5173/test-salon-mumbai
```

## Development

### Running in Development Mode

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Viewing Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

## Next Steps

1. Configure OpenAI API for AI-powered content generation
2. Set up Razorpay for payment processing
3. Customize the branding and colors
4. Deploy to production (see README.md for deployment guides)
5. Set up custom domain
6. Configure email notifications

## Support

If you encounter issues:
1. Check logs: `docker-compose logs`
2. Verify environment variables are set correctly
3. Ensure Docker has enough resources (4GB RAM minimum recommended)
4. Check README.md for detailed documentation

## Sample Test Data

You can use these values to test the application:

**Business:**
- Name: "Glamour Salon"
- Category: "Salon"
- City: "Mumbai"
- Phone: "9876543210"
- WhatsApp: "919876543210"

**Services:**
1. Haircut - ₹500 - 30 mins
2. Hair Coloring - ₹2000 - 90 mins
3. Facial - ₹1200 - 45 mins

Your website will be at: `http://localhost:5173/glamour-salon-mumbai`
