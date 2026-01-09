# Deployment Guide

This guide covers deploying One-Click Business Builder to various cloud platforms.

## Table of Contents
1. [General Prerequisites](#general-prerequisites)
2. [AWS Deployment](#aws-deployment)
3. [DigitalOcean Deployment](#digitalocean-deployment)
4. [Google Cloud Platform](#google-cloud-platform)
5. [Cloudflare Configuration](#cloudflare-configuration)
6. [Environment Variables](#environment-variables)

## General Prerequisites

- Domain name (e.g., yourdomain.com)
- SSL certificate (Let's Encrypt recommended)
- Docker and Docker Compose installed on server
- PostgreSQL database (managed or self-hosted)
- OpenAI API key (for AI features)
- Razorpay account (for payments)

## AWS Deployment

### Option 1: EC2 with Docker

1. **Launch EC2 Instance**
```bash
# Recommended: Ubuntu 22.04 LTS
# Instance type: t3.medium or higher (2 vCPU, 4GB RAM minimum)
```

2. **Install Dependencies**
```bash
# SSH into your EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

3. **Clone and Configure**
```bash
git clone <your-repo-url>
cd one-click-business-builder

# Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit with your production values
nano backend/.env
nano frontend/.env
```

4. **Deploy**
```bash
docker-compose -f docker-compose.prod.yml up -d
docker-compose exec backend npm run migrate
```

5. **Configure Security Groups**
- Allow inbound traffic on ports 80, 443, 22
- Restrict database port (5432) to localhost only

### Option 2: ECS with Fargate

1. **Create ECR Repositories**
```bash
aws ecr create-repository --repository-name ocbb-backend
aws ecr create-repository --repository-name ocbb-frontend
```

2. **Build and Push Images**
```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and push backend
cd backend
docker build -t ocbb-backend .
docker tag ocbb-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/ocbb-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/ocbb-backend:latest

# Build and push frontend
cd ../frontend
docker build -t ocbb-frontend .
docker tag ocbb-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/ocbb-frontend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/ocbb-frontend:latest
```

3. **Create RDS PostgreSQL Instance**
```bash
aws rds create-db-instance \
  --db-instance-identifier ocbb-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password <your-password> \
  --allocated-storage 20
```

4. **Create ECS Cluster and Services**
- Use AWS Console or CloudFormation to create ECS cluster
- Define task definitions for backend and frontend
- Create services with load balancer

## DigitalOcean Deployment

### Using Droplet

1. **Create Droplet**
- Choose Ubuntu 22.04 LTS
- Select plan: 2GB RAM minimum ($12/month)
- Add SSH key

2. **Initial Setup**
```bash
ssh root@your-droplet-ip

# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose
```

3. **Deploy Application**
```bash
git clone <your-repo-url>
cd one-click-business-builder

# Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
nano backend/.env  # Edit with production values

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose exec backend npm run migrate
```

4. **Install and Configure Nginx**
```bash
apt install nginx certbot python3-certbot-nginx -y

# Configure Nginx
nano /etc/nginx/sites-available/ocbb
```

Nginx configuration:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/ocbb /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx

# Get SSL certificate
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### Using DigitalOcean App Platform

1. **Create App**
- Go to DigitalOcean App Platform
- Connect your GitHub repository
- Choose "Docker Compose" option

2. **Configure Components**
- Backend: Port 5000
- Frontend: Port 80
- Database: PostgreSQL managed database

3. **Set Environment Variables**
- Add all required environment variables in the App Platform dashboard

4. **Deploy**
- Click "Deploy" and wait for build to complete

## Google Cloud Platform

### Using Compute Engine

Similar to AWS EC2 deployment:

1. **Create VM Instance**
```bash
gcloud compute instances create ocbb-instance \
  --zone=us-central1-a \
  --machine-type=e2-medium \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud
```

2. **SSH and Setup**
```bash
gcloud compute ssh ocbb-instance --zone=us-central1-a
# Follow same steps as AWS EC2 deployment
```

### Using Cloud Run

1. **Build and Push to GCR**
```bash
# Configure Docker for GCR
gcloud auth configure-docker

# Build and push backend
cd backend
docker build -t gcr.io/PROJECT-ID/ocbb-backend .
docker push gcr.io/PROJECT-ID/ocbb-backend

# Build and push frontend
cd ../frontend
docker build -t gcr.io/PROJECT-ID/ocbb-frontend .
docker push gcr.io/PROJECT-ID/ocbb-frontend
```

2. **Deploy to Cloud Run**
```bash
# Deploy backend
gcloud run deploy ocbb-backend \
  --image gcr.io/PROJECT-ID/ocbb-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated

# Deploy frontend
gcloud run deploy ocbb-frontend \
  --image gcr.io/PROJECT-ID/ocbb-frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## Cloudflare Configuration

### DNS Setup

1. **Add Domain to Cloudflare**
- Add your domain to Cloudflare
- Update nameservers at your registrar

2. **DNS Records**
```
Type: A
Name: @
Content: <your-server-ip>
Proxy: Enabled (orange cloud)

Type: A
Name: www
Content: <your-server-ip>
Proxy: Enabled (orange cloud)

Type: CNAME
Name: api
Content: yourdomain.com
Proxy: Enabled
```

### SSL/TLS Settings

1. **SSL/TLS Mode**
- Go to SSL/TLS → Overview
- Choose "Full (strict)" or "Full"

2. **Edge Certificates**
- Enable "Always Use HTTPS"
- Enable "Automatic HTTPS Rewrites"
- Minimum TLS Version: 1.2

### Page Rules

Create these page rules for optimization:

1. **API Caching**
```
URL: yourdomain.com/api/*
Settings:
- Cache Level: Bypass
- Security Level: Medium
```

2. **Static Assets**
```
URL: yourdomain.com/assets/*
Settings:
- Cache Level: Cache Everything
- Edge Cache TTL: 1 month
```

### Firewall Rules

1. **Rate Limiting**
```
(http.request.uri.path contains "/api/auth/login") and (rate_limit > 5)
Action: Challenge
```

2. **Bot Protection**
```
(cf.bot_management.score lt 30)
Action: Challenge
```

## Environment Variables

### Backend (.env)
```bash
NODE_ENV=production
PORT=5000

# Database (use managed database URL in production)
DATABASE_URL=postgresql://user:pass@host:5432/dbname
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=oneclickbusiness
DB_USER=dbuser
DB_PASSWORD=strongpassword

# JWT (use strong random string)
JWT_SECRET=$(openssl rand -base64 32)
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# OpenAI
OPENAI_API_KEY=sk-your-key

# Razorpay
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=your_secret

# URLs
FRONTEND_URL=https://yourdomain.com
BACKEND_URL=https://api.yourdomain.com
PLATFORM_DOMAIN=yourdomain.com
```

### Frontend (.env)
```bash
VITE_API_URL=https://api.yourdomain.com/api
VITE_PLATFORM_DOMAIN=yourdomain.com
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxx
```

## Post-Deployment Checklist

- [ ] SSL certificate installed and working
- [ ] Domain DNS configured correctly
- [ ] Database migrations run successfully
- [ ] Environment variables set correctly
- [ ] Health check endpoint accessible
- [ ] Test user signup and login
- [ ] Test business creation
- [ ] Test public website generation
- [ ] Test WhatsApp links
- [ ] Configure backups (database)
- [ ] Set up monitoring (optional)
- [ ] Configure log aggregation (optional)
- [ ] Test payment flow (if using Razorpay)
- [ ] Review security settings

## Monitoring and Maintenance

### Health Checks
```bash
# Check backend
curl https://api.yourdomain.com/health

# Check database connection
docker-compose exec backend npm run migrate
```

### Logs
```bash
# View application logs
docker-compose logs -f backend
docker-compose logs -f frontend

# View Nginx logs (if using Nginx)
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Backups
```bash
# Backup database
docker-compose exec postgres pg_dump -U postgres oneclickbusiness > backup.sql

# Restore database
docker-compose exec -T postgres psql -U postgres oneclickbusiness < backup.sql
```

### Updates
```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose -f docker-compose.prod.yml up -d --build

# Run any new migrations
docker-compose exec backend npm run migrate
```

## Troubleshooting

### Application Won't Start
```bash
# Check logs
docker-compose logs

# Check disk space
df -h

# Check memory
free -m
```

### Database Connection Issues
```bash
# Test database connection
docker-compose exec backend node -e "const {query} = require('./src/config/database'); query('SELECT NOW()').then(console.log)"
```

### SSL Certificate Issues
```bash
# Renew certificate
certbot renew

# Test renewal
certbot renew --dry-run
```

## Support

For deployment issues:
- Check logs first
- Verify environment variables
- Ensure ports are open
- Check DNS propagation
- Verify SSL certificates

For additional help, open an issue on GitHub or contact support.
