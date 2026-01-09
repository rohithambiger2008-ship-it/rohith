# API Documentation

Complete API reference for One-Click Business Builder.

**Base URL:** `http://localhost:5000/api` (development)

**Authentication:** Bearer token in `Authorization` header

---

## Table of Contents

1. [Authentication](#authentication)
2. [Business Management](#business-management)
3. [Service Management](#service-management)
4. [Analytics](#analytics)
5. [Subscriptions](#subscriptions)
6. [Public API](#public-api)
7. [Admin API](#admin-api)
8. [Error Responses](#error-responses)

---

## Authentication

### Sign Up
Create a new user account.

**Endpoint:** `POST /auth/signup`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `409 Conflict` - Email already registered
- `400 Bad Request` - Invalid email or password

---

### Login
Authenticate and get access tokens.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `401 Unauthorized` - Invalid credentials

---

### Refresh Token
Get new access token using refresh token.

**Endpoint:** `POST /auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Get Profile
Get current user profile.

**Endpoint:** `GET /auth/profile`

**Headers:** `Authorization: Bearer {accessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "created_at": "2024-01-09T10:00:00.000Z"
    }
  }
}
```

---

## Business Management

### Create Business
Create a new business profile.

**Endpoint:** `POST /businesses`

**Headers:** `Authorization: Bearer {accessToken}`

**Request Body:**
```json
{
  "business_name": "Glamour Salon",
  "category": "Salon",
  "city": "Mumbai",
  "phone": "9876543210",
  "whatsapp_number": "919876543210",
  "address": "123 Fashion Street, Mumbai",
  "logo_url": "https://example.com/logo.png",
  "services": [
    {
      "service_name": "Haircut",
      "description": "Professional haircut service",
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
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Business created successfully",
  "data": {
    "business": {
      "id": 1,
      "user_id": 1,
      "business_name": "Glamour Salon",
      "category": "Salon",
      "city": "Mumbai",
      "phone": "9876543210",
      "whatsapp_number": "919876543210",
      "address": "123 Fashion Street, Mumbai",
      "website_slug": "glamour-salon-mumbai",
      "logo_url": "https://example.com/logo.png",
      "tagline": "Your trusted salon in Mumbai",
      "about_us": "Welcome to Glamour Salon...",
      "description": "Professional salon services...",
      "plan": "free",
      "is_active": true,
      "created_at": "2024-01-09T10:00:00.000Z"
    },
    "services": [
      {
        "id": 1,
        "business_id": 1,
        "service_name": "Haircut",
        "description": "Professional haircut service",
        "price": "500.00",
        "duration": 30,
        "is_active": true
      }
    ]
  }
}
```

**Errors:**
- `400 Bad Request` - User already has a business
- `400 Bad Request` - Validation errors

---

### Get User's Businesses
Get all businesses owned by the current user.

**Endpoint:** `GET /businesses`

**Headers:** `Authorization: Bearer {accessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "businesses": [
      {
        "id": 1,
        "business_name": "Glamour Salon",
        "category": "Salon",
        "city": "Mumbai",
        "website_slug": "glamour-salon-mumbai",
        "plan": "free",
        "services": [...]
      }
    ]
  }
}
```

---

### Get Business Details
Get details of a specific business.

**Endpoint:** `GET /businesses/:businessId`

**Headers:** `Authorization: Bearer {accessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "business": {...},
    "services": [...]
  }
}
```

**Errors:**
- `403 Forbidden` - Not authorized to access this business
- `404 Not Found` - Business not found

---

### Update Business
Update business information.

**Endpoint:** `PUT /businesses/:businessId`

**Headers:** `Authorization: Bearer {accessToken}`

**Request Body:**
```json
{
  "business_name": "New Name",
  "phone": "9999999999",
  "address": "New Address"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Business updated successfully",
  "data": {
    "business": {...}
  }
}
```

---

### Delete Business
Delete a business and all associated data.

**Endpoint:** `DELETE /businesses/:businessId`

**Headers:** `Authorization: Bearer {accessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Business deleted successfully"
}
```

---

### Check Slug Availability
Check if a website slug is available.

**Endpoint:** `GET /businesses/check-slug/:slug`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "available": true
  }
}
```

---

## Service Management

### Create Service
Add a new service to a business.

**Endpoint:** `POST /services/:businessId`

**Headers:** `Authorization: Bearer {accessToken}`

**Request Body:**
```json
{
  "service_name": "Facial Treatment",
  "description": "Relaxing facial treatment",
  "price": 1200,
  "duration": 45
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Service created successfully",
  "data": {
    "service": {
      "id": 3,
      "business_id": 1,
      "service_name": "Facial Treatment",
      "description": "Relaxing facial treatment",
      "price": "1200.00",
      "duration": 45,
      "is_active": true
    }
  }
}
```

**Errors:**
- `403 Forbidden` - Free plan limited to 5 services

---

### Get Services
Get all services for a business.

**Endpoint:** `GET /services/:businessId`

**Headers:** `Authorization: Bearer {accessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "services": [
      {
        "id": 1,
        "service_name": "Haircut",
        "description": "Professional haircut",
        "price": "500.00",
        "duration": 30
      }
    ]
  }
}
```

---

### Update Service
Update a service.

**Endpoint:** `PUT /services/:businessId/:serviceId`

**Headers:** `Authorization: Bearer {accessToken}`

**Request Body:**
```json
{
  "price": 600,
  "description": "Updated description"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Service updated successfully",
  "data": {
    "service": {...}
  }
}
```

---

### Delete Service
Delete a service.

**Endpoint:** `DELETE /services/:businessId/:serviceId`

**Headers:** `Authorization: Bearer {accessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Service deleted successfully"
}
```

---

### Get WhatsApp Link
Get WhatsApp booking link for a service.

**Endpoint:** `GET /services/whatsapp/:serviceId`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "whatsappLink": "https://wa.me/919876543210?text=Hi!%20I%20want%20to%20book%20Haircut%20for%20₹500",
    "service": "Haircut",
    "price": "500.00"
  }
}
```

---

## Analytics

*Note: Analytics endpoints require Pro plan*

### Get Business Analytics
Get analytics for a business.

**Endpoint:** `GET /analytics/:businessId?days=30`

**Headers:** `Authorization: Bearer {accessToken}`

**Query Parameters:**
- `days` (optional) - Number of days (default: 30)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "analytics": [
      {
        "date": "2024-01-09",
        "page_views": 45,
        "whatsapp_clicks": 12
      }
    ],
    "totals": {
      "total_page_views": 450,
      "total_whatsapp_clicks": 120
    }
  }
}
```

**Errors:**
- `403 Forbidden` - Feature only available for Pro plan

---

### Get Daily Analytics
Get analytics for a specific date range.

**Endpoint:** `GET /analytics/:businessId/daily?start_date=2024-01-01&end_date=2024-01-31`

**Headers:** `Authorization: Bearer {accessToken}`

**Query Parameters:**
- `start_date` (required) - Start date (YYYY-MM-DD)
- `end_date` (required) - End date (YYYY-MM-DD)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "analytics": [...]
  }
}
```

---

## Subscriptions

### Create Subscription Order
Create a Razorpay order for Pro plan.

**Endpoint:** `POST /subscriptions/create-order`

**Headers:** `Authorization: Bearer {accessToken}`

**Request Body:**
```json
{
  "businessId": 1
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "orderId": "order_xxxxx",
    "amount": 99900,
    "currency": "INR"
  }
}
```

---

### Verify Payment
Verify Razorpay payment and activate subscription.

**Endpoint:** `POST /subscriptions/verify-payment`

**Headers:** `Authorization: Bearer {accessToken}`

**Request Body:**
```json
{
  "businessId": 1,
  "razorpay_order_id": "order_xxxxx",
  "razorpay_payment_id": "pay_xxxxx",
  "razorpay_signature": "signature_xxxxx"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Payment verified and subscription activated"
}
```

---

### Get Subscription
Get active subscription details.

**Endpoint:** `GET /subscriptions/:businessId`

**Headers:** `Authorization: Bearer {accessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "subscription": {
      "id": 1,
      "plan_type": "pro",
      "status": "active",
      "start_date": "2024-01-09",
      "end_date": "2024-02-09",
      "amount": "999.00"
    }
  }
}
```

---

### Cancel Subscription
Cancel active subscription.

**Endpoint:** `POST /subscriptions/:businessId/cancel`

**Headers:** `Authorization: Bearer {accessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Subscription cancelled successfully"
}
```

---

## Public API

*Note: These endpoints do not require authentication*

### Get Public Business
Get public business data by slug.

**Endpoint:** `GET /public/business/:slug`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "business": {
      "id": 1,
      "business_name": "Glamour Salon",
      "tagline": "Your trusted salon in Mumbai",
      "about_us": "Welcome to Glamour Salon...",
      "phone": "9876543210",
      "whatsapp_number": "919876543210",
      "address": "123 Fashion Street, Mumbai",
      "logo_url": "https://example.com/logo.png"
    },
    "services": [
      {
        "id": 1,
        "service_name": "Haircut",
        "description": "Professional haircut",
        "price": "500.00",
        "duration": 30
      }
    ]
  }
}
```

**Errors:**
- `404 Not Found` - Business not found
- `403 Forbidden` - Business is inactive

---

### Track Page View
Track a page view for analytics.

**Endpoint:** `POST /public/business/:slug/track-view`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Page view tracked"
}
```

---

### Track WhatsApp Click
Track a WhatsApp button click.

**Endpoint:** `POST /public/business/:slug/track-whatsapp-click`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "WhatsApp click tracked"
}
```

---

## Admin API

*Note: These endpoints require admin authentication*

### Admin Login
Authenticate as admin.

**Endpoint:** `POST /admin/login`

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "adminpassword"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "admin": {
      "id": 1,
      "email": "admin@example.com"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Get All Businesses
Get list of all businesses.

**Endpoint:** `GET /admin/businesses?page=1&limit=50&category=Salon&plan=pro`

**Headers:** `Authorization: Bearer {adminAccessToken}`

**Query Parameters:**
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Items per page (default: 50)
- `category` (optional) - Filter by category
- `plan` (optional) - Filter by plan (free/pro)
- `is_active` (optional) - Filter by status (true/false)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "businesses": [...],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 50,
      "totalPages": 3
    }
  }
}
```

---

### Get Platform Analytics
Get overall platform statistics.

**Endpoint:** `GET /admin/analytics`

**Headers:** `Authorization: Bearer {adminAccessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "totalUsers": 250,
    "totalBusinesses": 180,
    "proPlanCount": 45,
    "freePlanCount": 135,
    "totalRevenue": 44955.00,
    "revenueByMonth": [
      {
        "month": "2024-01-01",
        "revenue": "15000.00",
        "count": 15
      }
    ],
    "totalPageViews": 5420,
    "totalWhatsAppClicks": 1234
  }
}
```

---

### Toggle Business Status
Activate or deactivate a business.

**Endpoint:** `PUT /admin/businesses/:businessId/toggle-status`

**Headers:** `Authorization: Bearer {adminAccessToken}`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Business activated successfully",
  "data": {
    "business": {
      "id": 1,
      "is_active": true
    }
  }
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Request successful |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |

### Rate Limiting

**Limit:** 100 requests per 15 minutes per IP

**Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704801600
```

**Error Response:** `429 Too Many Requests`
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## Testing with cURL

### Sign Up and Create Business
```bash
# 1. Sign up
TOKEN=$(curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}' \
  | jq -r '.data.accessToken')

# 2. Create business
curl -X POST http://localhost:5000/api/businesses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "business_name": "Test Salon",
    "category": "Salon",
    "city": "Mumbai",
    "phone": "9876543210",
    "whatsapp_number": "919876543210",
    "services": [{"service_name": "Haircut", "price": 500}]
  }'
```

---

**API Version:** 1.0.0
**Last Updated:** 2024
