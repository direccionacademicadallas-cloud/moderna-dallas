# Deployment Guide - MODERNA DALLAS App

## Overview

This guide covers the deployment process for the MODERNA DALLAS exam management system in production environments.

## Prerequisites

- Node.js 18+ and npm 9+
- PostgreSQL 15+
- SSL certificates (Let's Encrypt recommended)
- Domain name configured
- Server with at least 2GB RAM

## Environment Setup

### 1. Production Environment Variables

Copy and configure the production environment files:

```bash
# Backend
cp backend/.env.production.example backend/.env.production
# Edit backend/.env.production with your production values

# Frontend
cp frontend/.env.production.example frontend/.env.production
# Edit frontend/.env.production with your production values
```

### 2. SSL Certificate Setup

#### Option A: Let's Encrypt (Recommended)
```bash
node scripts/setup-ssl.js your-domain.com letsencrypt
```

#### Option B: Self-signed (Development/Testing only)
```bash
node scripts/setup-ssl.js your-domain.com self-signed
```

### 3. Database Setup

```bash
# Create production database
createdb instituto_belleza_prod

# Run migrations
cd backend
NODE_ENV=production npx prisma migrate deploy
NODE_ENV=production npx prisma db seed
```

## Deployment Methods

### Method 1: Traditional Server Deployment

#### 1. Build the Application
```bash
npm run build:production
```

#### 2. Deploy to Server
```bash
# Create deployment package
npm run deploy:production

# Upload to server
scp instituto-belleza-production-*.tar.gz user@your-server:/opt/instituto-belleza/

# On server: Extract and install
cd /opt/instituto-belleza
tar -xzf instituto-belleza-production-*.tar.gz
npm ci --production

# Start the application
npm run start:production
```

#### 3. Process Management (PM2 Recommended)
```bash
# Install PM2 globally
npm install -g pm2

# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'instituto-belleza',
    script: 'backend/dist/index.js',
    cwd: '/opt/instituto-belleza',
    env: {
      NODE_ENV: 'production'
    },
    instances: 'max',
    exec_mode: 'cluster',
    max_memory_restart: '1G',
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
}
EOF

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Method 2: Docker Deployment

#### 1. Build Docker Image
```bash
docker build -t instituto-belleza:latest .
```

#### 2. Run with Docker Compose
```bash
# Create .env file for docker-compose
cat > .env << EOF
DATABASE_URL=postgresql://postgres:password@db:5432/instituto_belleza_prod
POSTGRES_PASSWORD=your_secure_password
JWT_SECRET=your_jwt_secret_here
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
SESSION_SECRET=your_session_secret
FRONTEND_URL=https://your-domain.com
EOF

# Start services
docker-compose -f docker-compose.prod.yml up -d
```

## Monitoring and Maintenance

### Health Checks

The application provides several monitoring endpoints:

- **Health Check**: `GET /api/health`
- **Metrics**: `GET /api/metrics`

### Log Management

Logs are stored in the following locations:

- **Application Logs**: `backend/logs/`
  - `combined.log` - All application logs
  - `error.log` - Error logs only
- **Access Logs**: Nginx access logs (if using Docker setup)

### Log Rotation

Set up log rotation to prevent disk space issues:

```bash
# Create logrotate configuration
sudo cat > /etc/logrotate.d/instituto-belleza << EOF
/opt/instituto-belleza/backend/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 nodejs nodejs
    postrotate
        pm2 reload instituto-belleza
    endscript
}
EOF
```

### Database Backups

Set up automated database backups:

```bash
# Create backup script
cat > /opt/instituto-belleza/backup.sh << EOF
#!/bin/bash
BACKUP_DIR="/opt/instituto-belleza/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

pg_dump instituto_belleza_prod > $BACKUP_DIR/backup_$DATE.sql
gzip $BACKUP_DIR/backup_$DATE.sql

# Keep only last 30 days of backups
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete
EOF

chmod +x /opt/instituto-belleza/backup.sh

# Add to crontab (daily at 2 AM)
echo "0 2 * * * /opt/instituto-belleza/backup.sh" | crontab -
```

## Security Considerations

### 1. Firewall Configuration
```bash
# Allow only necessary ports
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP (redirects to HTTPS)
ufw allow 443/tcp   # HTTPS
ufw enable
```

### 2. SSL Certificate Renewal (Let's Encrypt)
```bash
# Add to crontab for automatic renewal
echo "0 12 * * * /usr/bin/certbot renew --quiet --post-hook 'systemctl reload nginx'" | crontab -
```

### 3. Environment Security
- Store sensitive environment variables securely
- Use strong, unique passwords for all services
- Regularly update dependencies
- Monitor security advisories

## Performance Optimization

### 1. Database Optimization
```sql
-- Create indexes for better performance
CREATE INDEX CONCURRENTLY idx_exams_created_by ON exams(created_by);
CREATE INDEX CONCURRENTLY idx_exams_area_id ON exams(area_id);
CREATE INDEX CONCURRENTLY idx_exams_status ON exams(status);
```

### 2. Nginx Caching (if using reverse proxy)
```nginx
# Add to nginx.conf
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g inactive=60m;

location /api/ {
    proxy_cache api_cache;
    proxy_cache_valid 200 5m;
    proxy_cache_key "$scheme$request_method$host$request_uri";
    add_header X-Cache-Status $upstream_cache_status;
    # ... other proxy settings
}
```

## Troubleshooting

### Common Issues

1. **Application won't start**
   - Check environment variables
   - Verify database connection
   - Check SSL certificate paths

2. **Database connection errors**
   - Verify DATABASE_URL format
   - Check PostgreSQL service status
   - Verify network connectivity

3. **SSL certificate issues**
   - Check certificate file permissions
   - Verify certificate validity
   - Check domain configuration

### Useful Commands

```bash
# Check application status
pm2 status
pm2 logs instituto-belleza

# Check database connection
psql $DATABASE_URL -c "SELECT 1;"

# Test SSL certificate
openssl x509 -in /path/to/cert.pem -text -noout

# Check application health
curl -k https://your-domain.com/api/health
```

## Rollback Procedure

In case of deployment issues:

1. **Stop the new version**
   ```bash
   pm2 stop instituto-belleza
   ```

2. **Restore previous version**
   ```bash
   cd /opt/instituto-belleza
   tar -xzf previous-version.tar.gz
   ```

3. **Rollback database (if needed)**
   ```bash
   psql instituto_belleza_prod < backups/backup_YYYYMMDD_HHMMSS.sql
   ```

4. **Restart application**
   ```bash
   pm2 start instituto-belleza
   ```

## Support and Maintenance

- Monitor application logs regularly
- Keep dependencies updated
- Perform regular security audits
- Test backup and restore procedures
- Monitor system resources (CPU, memory, disk)

For additional support, check the application logs and monitoring endpoints for detailed error information.