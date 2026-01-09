# Testing Guide

## Manual Testing Checklist

### 1. Environment Setup Test
```bash
# Check if .env files exist
ls backend/.env
ls frontend/.env

# Verify Docker is running
docker --version
docker-compose --version
```

### 2. Start Application
```bash
# Start all services
docker-compose up -d

# Wait for services to be ready
sleep 30

# Check if all containers are running
docker-compose ps
```

Expected output:
- ocbb-postgres: Up (healthy)
- ocbb-backend: Up
- ocbb-frontend: Up

### 3. Run Database Migrations
```bash
# Run migrations
docker-compose exec backend npm run migrate
```

Expected: "All migrations completed successfully"

### 4. Health Checks
```bash
# Backend health check
curl http://localhost:5000/health

# Backend API root
curl http://localhost:5000/

# Frontend (should return HTML)
curl http://localhost:5173/
```

### 5. Test Authentication Flow

#### Sign Up
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123456"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "test@example.com"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123456"
  }'
```

Save the `accessToken` from response for next steps.

### 6. Test Business Creation
```bash
# Replace YOUR_TOKEN with the accessToken from login
curl -X POST http://localhost:5000/api/businesses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "business_name": "Test Salon",
    "category": "Salon",
    "city": "Mumbai",
    "phone": "9876543210",
    "whatsapp_number": "919876543210",
    "address": "123 Test Street, Mumbai",
    "services": [
      {
        "service_name": "Haircut",
        "description": "Professional haircut",
        "price": 500,
        "duration": 30
      },
      {
        "service_name": "Hair Coloring",
        "description": "Full hair coloring",
        "price": 2000,
        "duration": 90
      }
    ]
  }'
```

Expected response includes:
- Business with generated slug (e.g., "test-salon-mumbai")
- AI-generated tagline, about_us, description
- Services created successfully

### 7. Test Public Website
```bash
# Get public business data (replace slug with your business slug)
curl http://localhost:5000/api/public/business/test-salon-mumbai
```

Or visit in browser:
```
http://localhost:5173/test-salon-mumbai
```

### 8. Browser Testing

#### Landing Page
1. Open http://localhost:5173/
2. Check:
   - [ ] Hero section displays
   - [ ] Features section displays
   - [ ] Pricing table displays
   - [ ] All buttons work
   - [ ] Responsive on mobile

#### Sign Up
1. Go to http://localhost:5173/signup
2. Test:
   - [ ] Email validation
   - [ ] Password validation
   - [ ] Confirm password matching
   - [ ] Error messages display
   - [ ] Successful signup redirects

#### Login
1. Go to http://localhost:5173/login
2. Test:
   - [ ] Valid credentials login
   - [ ] Invalid credentials show error
   - [ ] Remember me checkbox
   - [ ] Redirect to dashboard after login

#### Onboarding
1. After signup, should redirect to /onboarding
2. Test:
   - [ ] All fields validate
   - [ ] Can add multiple services
   - [ ] Can remove services
   - [ ] Submit creates business
   - [ ] Redirect to dashboard

#### Dashboard
1. Go to http://localhost:5173/dashboard
2. Test Overview Tab:
   - [ ] Business name displays
   - [ ] Website URL displays
   - [ ] Copy button works
   - [ ] Visit button opens public site
   - [ ] Business details show correctly

3. Test Services Tab:
   - [ ] Can add new service
   - [ ] Services list displays
   - [ ] WhatsApp links display
   - [ ] Copy WhatsApp link works
   - [ ] Can delete service

4. Test Settings Tab:
   - [ ] Settings page displays

5. Test Subscription Tab:
   - [ ] Current plan shows
   - [ ] Upgrade button displays (if free plan)

#### Public Website
1. Visit http://localhost:5173/YOUR-BUSINESS-SLUG
2. Test:
   - [ ] Business name and logo display
   - [ ] About section shows
   - [ ] All services display with prices
   - [ ] WhatsApp booking buttons work
   - [ ] Call button works
   - [ ] Contact info displays
   - [ ] Footer displays
   - [ ] Responsive on mobile

### 9. Database Verification
```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres -d oneclickbusiness

# Check users
SELECT id, email, created_at FROM users;

# Check businesses
SELECT id, business_name, category, city, website_slug FROM businesses;

# Check services
SELECT id, business_id, service_name, price FROM services;

# Exit
\q
```

### 10. Analytics Testing (Pro Plan Only)
```bash
# Track page view
curl -X POST http://localhost:5000/api/public/business/test-salon-mumbai/track-view

# Track WhatsApp click
curl -X POST http://localhost:5000/api/public/business/test-salon-mumbai/track-whatsapp-click

# Check analytics (requires Pro plan and auth token)
curl -X GET http://localhost:5000/api/analytics/BUSINESS_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 11. Error Handling Tests

#### Invalid Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "wrong@example.com",
    "password": "wrongpass"
  }'
```
Expected: 401 status with error message

#### Duplicate Email
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123456"
  }'
```
Expected: 409 status with "Email already registered"

#### Access Without Token
```bash
curl -X GET http://localhost:5000/api/businesses
```
Expected: 401 status with "Access token required"

#### Access Wrong Business
```bash
# Try to access another user's business
curl -X GET http://localhost:5000/api/businesses/999 \
  -H "Authorization: Bearer YOUR_TOKEN"
```
Expected: 403 or 404 status

### 12. WhatsApp Link Testing
1. Get a WhatsApp link from a service
2. Click the link
3. Should open WhatsApp with pre-filled message:
   ```
   Hi! I want to book [SERVICE_NAME] for ₹[PRICE]
   ```

### 13. Performance Testing
```bash
# Test API response time
time curl http://localhost:5000/health

# Test database query time
docker-compose exec backend node -e "
const {query} = require('./src/config/database');
const start = Date.now();
query('SELECT COUNT(*) FROM users').then(() => {
  console.log('Query time:', Date.now() - start, 'ms');
  process.exit();
});
"
```

### 14. Mobile Responsiveness
Test on mobile devices or use browser DevTools:
1. Landing page
2. Sign up/Login forms
3. Onboarding form
4. Dashboard
5. Public website

Breakpoints to test:
- 375px (Mobile)
- 768px (Tablet)
- 1024px (Desktop)
- 1440px (Large Desktop)

## Common Issues & Solutions

### Issue: "Connection refused" on port 5432
**Solution:**
```bash
docker-compose restart postgres
# Wait 10 seconds
docker-compose exec backend npm run migrate
```

### Issue: Frontend not loading
**Solution:**
```bash
docker-compose logs frontend
# Check for build errors
docker-compose restart frontend
```

### Issue: "Migration already executed"
**Solution:** This is normal on subsequent runs. Migrations are idempotent.

### Issue: CORS errors
**Solution:** Check that FRONTEND_URL in backend/.env matches your frontend URL

### Issue: JWT token expired
**Solution:** Get a new token by logging in again

### Issue: Services not saving
**Solution:**
- Check if free plan limit (5 services) reached
- Verify business_id is correct
- Check backend logs: `docker-compose logs backend`

## Automated Testing Script

Create a file `test-api.sh`:
```bash
#!/bin/bash

API_URL="http://localhost:5000/api"

echo "Testing One-Click Business Builder API..."

# Test 1: Health check
echo "1. Health Check"
curl -s $API_URL/../health | jq .

# Test 2: Sign up
echo "2. Sign Up"
SIGNUP_RESPONSE=$(curl -s -X POST $API_URL/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"autotest@example.com","password":"test123456"}')
echo $SIGNUP_RESPONSE | jq .

# Extract token
TOKEN=$(echo $SIGNUP_RESPONSE | jq -r '.data.accessToken')

# Test 3: Get Profile
echo "3. Get Profile"
curl -s -X GET $API_URL/auth/profile \
  -H "Authorization: Bearer $TOKEN" | jq .

# Test 4: Create Business
echo "4. Create Business"
curl -s -X POST $API_URL/businesses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "business_name": "Auto Test Salon",
    "category": "Salon",
    "city": "Mumbai",
    "phone": "9876543210",
    "whatsapp_number": "919876543210",
    "services": [{"service_name":"Test Service","price":100}]
  }' | jq .

echo "Tests completed!"
```

Run with:
```bash
chmod +x test-api.sh
./test-api.sh
```

## Load Testing (Optional)

Using Apache Bench:
```bash
# Install Apache Bench
apt-get install apache2-utils

# Test health endpoint
ab -n 1000 -c 10 http://localhost:5000/health

# Test public business page
ab -n 100 -c 5 http://localhost:5000/api/public/business/test-salon-mumbai
```

## Success Criteria

All tests should pass:
- [x] Backend starts without errors
- [x] Frontend builds and serves
- [x] Database migrations run successfully
- [x] User can sign up
- [x] User can login
- [x] User can create business
- [x] Public website is accessible
- [x] Services can be managed
- [x] WhatsApp links work
- [x] Analytics track correctly
- [x] All pages are responsive
- [x] No console errors
- [x] API responds within 200ms
- [x] Database queries are fast

## Cleanup After Testing

```bash
# Stop all services
docker-compose down

# Remove all data (WARNING: Deletes everything)
docker-compose down -v

# Remove test user from database (if keeping database)
docker-compose exec postgres psql -U postgres -d oneclickbusiness -c "DELETE FROM users WHERE email LIKE '%test%';"
```

---

**Happy Testing! 🚀**
