#!/bin/bash
# JC System - Automated VPS Deployment Script
# Tested on: Ubuntu 20.04, Ubuntu 22.04, Debian 11
# Usage: sudo ./deploy-vps.sh

set -e  # Exit on error

echo "================================================"
echo "  JC System - VPS Deployment Script"
echo "================================================"
echo ""

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   echo "Error: This script must be run as root (use sudo)" 
   exit 1
fi

# Configuration
APP_NAME="jcapp"
APP_USER="jcappuser"
APP_DIR="/var/www/$APP_NAME"
CONFIG_DIR="/etc/$APP_NAME"
SECRETS_DIR="/var/secrets"
LOG_DIR="/var/log/$APP_NAME"
DOMAIN=""

# Ask for domain
read -p "Enter your domain name (or press Enter to skip SSL setup): " DOMAIN

echo ""
echo "Step 1: Updating system packages..."
apt update && apt upgrade -y

echo ""
echo "Step 2: Installing required packages..."
apt install -y curl wget unzip nginx supervisor certbot python3-certbot-nginx ufw openssl

echo ""
echo "Step 3: Installing .NET Runtime..."

# Detect Ubuntu version
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
    VER=$VERSION_ID
fi

if [ "$OS" = "ubuntu" ]; then
    if [ "$VER" = "22.04" ]; then
        wget https://packages.microsoft.com/config/ubuntu/22.04/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
    elif [ "$VER" = "20.04" ]; then
        wget https://packages.microsoft.com/config/ubuntu/20.04/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
    else
        echo "Warning: Unsupported Ubuntu version. Attempting to use 22.04 packages..."
        wget https://packages.microsoft.com/config/ubuntu/22.04/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
    fi
    
    dpkg -i packages-microsoft-prod.deb
    rm packages-microsoft-prod.deb
    apt update
    apt install -y aspnetcore-runtime-9.0
else
    echo "Error: This script is designed for Ubuntu. For other distributions, install .NET manually."
    exit 1
fi

# Verify .NET installation
if ! command -v dotnet &> /dev/null; then
    echo "Error: .NET installation failed!"
    exit 1
fi

echo ""
echo "Step 4: Creating application user and directories..."

# Create user if doesn't exist
if ! id "$APP_USER" &>/dev/null; then
    useradd -r -s /bin/false $APP_USER
    echo "? Created user: $APP_USER"
else
    echo "? User $APP_USER already exists"
fi

# Create directories
mkdir -p $APP_DIR
mkdir -p $CONFIG_DIR
mkdir -p $SECRETS_DIR
mkdir -p $LOG_DIR

chown -R $APP_USER:$APP_USER $APP_DIR
chown -R $APP_USER:$APP_USER $LOG_DIR

echo ""
echo "Step 5: Generating JWT Secret Key..."
SECRET_KEY=$(openssl rand -base64 64)
echo "$SECRET_KEY" > $SECRETS_DIR/jwt_secret.key
chmod 600 $SECRETS_DIR/jwt_secret.key
chown root:root $SECRETS_DIR/jwt_secret.key

echo "? JWT Secret Key generated and saved to: $SECRETS_DIR/jwt_secret.key"
echo ""
echo "??  IMPORTANT: Save this secret key to your password manager!"
echo "Secret Key: $SECRET_KEY"
echo ""
read -p "Press Enter to continue..."

echo ""
echo "Step 6: Creating environment configuration..."

# Get database connection string
echo ""
echo "Database Configuration:"
read -p "Database Server (default: localhost): " DB_SERVER
DB_SERVER=${DB_SERVER:-localhost}

read -p "Database Name (default: JC): " DB_NAME
DB_NAME=${DB_NAME:-JC}

read -p "Database User (default: jcuser): " DB_USER
DB_USER=${DB_USER:-jcuser}

read -sp "Database Password: " DB_PASS
echo ""

cat > $CONFIG_DIR/production.env <<EOF
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://localhost:5000
JwtSettings__SecretKey=$SECRET_KEY
JwtSettings__Issuer=JCSystem
JwtSettings__Audience=JCSystemClient
JwtSettings__AccessTokenExpirationMinutes=15
JwtSettings__RefreshTokenExpirationDays=7
ConnectionStrings__Active=JC
ConnectionStrings__JC=Server=$DB_SERVER;Database=$DB_NAME;User Id=$DB_USER;Password=$DB_PASS;Encrypt=False;TrustServerCertificate=True
EOF

chmod 600 $CONFIG_DIR/production.env
chown root:root $CONFIG_DIR/production.env

echo "? Environment configuration created at: $CONFIG_DIR/production.env"

echo ""
echo "Step 7: Application files..."
echo "??  Please upload your application files to: $APP_DIR"
echo ""
echo "From your development machine, run:"
echo "  cd JC.Server"
echo "  dotnet publish -c Release -r linux-x64 -o ./publish"
echo "  tar -czf jcapp.tar.gz -C ./publish ."
echo "  scp jcapp.tar.gz user@$(hostname -I | awk '{print $1}'):/tmp/"
echo ""
echo "Then extract on this server:"
echo "  tar -xzf /tmp/jcapp.tar.gz -C $APP_DIR/"
echo "  chown -R $APP_USER:$APP_USER $APP_DIR"
echo ""
read -p "Press Enter when files are uploaded and extracted..."

echo ""
echo "Step 8: Creating systemd service..."

cat > /etc/systemd/system/$APP_NAME.service <<EOF
[Unit]
Description=JC System Web Application
After=network.target

[Service]
Type=notify
User=$APP_USER
Group=$APP_USER
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/dotnet $APP_DIR/JC.Server.dll

# Environment configuration
EnvironmentFile=$CONFIG_DIR/production.env

# Restart configuration
Restart=on-failure
RestartSec=10
KillSignal=SIGINT
SyslogIdentifier=$APP_NAME

# Security hardening
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$LOG_DIR

# Logging
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable $APP_NAME.service
systemctl start $APP_NAME.service

echo "? Systemd service created and started"

# Wait a bit for service to start
sleep 3

# Check if service is running
if systemctl is-active --quiet $APP_NAME.service; then
    echo "? Application is running!"
else
    echo "? Application failed to start. Check logs with: journalctl -u $APP_NAME.service -n 50"
    exit 1
fi

echo ""
echo "Step 9: Configuring Nginx..."

# Remove default nginx config
rm -f /etc/nginx/sites-enabled/default

# Create nginx config
cat > /etc/nginx/sites-available/$APP_NAME <<EOF
upstream ${APP_NAME}_backend {
    server localhost:5000;
    keepalive 32;
}

server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN:-_};

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        proxy_pass http://${APP_NAME}_backend;
        proxy_http_version 1.1;
        
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header X-Forwarded-Host \$host;
        proxy_set_header X-Forwarded-Port \$server_port;
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        proxy_buffering off;
        proxy_cache_bypass \$http_upgrade;
    }

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
EOF

ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/

# Test nginx config
if nginx -t; then
    systemctl restart nginx
    echo "? Nginx configured and restarted"
else
    echo "? Nginx configuration error!"
    exit 1
fi

echo ""
echo "Step 10: Configuring firewall..."

ufw --force enable
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw deny 5000/tcp

echo "? Firewall configured"

# Setup SSL if domain provided
if [ -n "$DOMAIN" ]; then
    echo ""
    echo "Step 11: Setting up SSL certificate..."
    
    read -p "Enter email for Let's Encrypt notifications: " SSL_EMAIL
    
    if [ -n "$SSL_EMAIL" ]; then
        certbot --nginx -d $DOMAIN --non-interactive --agree-tos -m $SSL_EMAIL --redirect
        
        if [ $? -eq 0 ]; then
            echo "? SSL certificate installed successfully!"
        else
            echo "? SSL certificate installation failed. You can run this manually later:"
            echo "  sudo certbot --nginx -d $DOMAIN"
        fi
    fi
fi

echo ""
echo "================================================"
echo "  Deployment Complete!"
echo "================================================"
echo ""
echo "Application Details:"
echo "  - Service Name: $APP_NAME"
echo "  - App Directory: $APP_DIR"
echo "  - Config Directory: $CONFIG_DIR"
echo "  - Log Directory: $LOG_DIR"
echo ""
echo "Useful Commands:"
echo "  - View status: sudo systemctl status $APP_NAME"
echo "  - View logs: sudo journalctl -u $APP_NAME -f"
echo "  - Restart: sudo systemctl restart $APP_NAME"
echo ""
if [ -n "$DOMAIN" ]; then
    echo "Your application should be accessible at:"
    echo "  https://$DOMAIN"
else
    echo "Your application should be accessible at:"
    echo "  http://$(hostname -I | awk '{print $1}')"
fi
echo ""
echo "??  IMPORTANT: Save your JWT Secret Key securely!"
echo "Secret Key Location: $SECRETS_DIR/jwt_secret.key"
echo ""
echo "Next Steps:"
echo "  1. Run database migrations (if needed)"
echo "  2. Test your application"
echo "  3. Setup monitoring and backups"
echo ""
echo "================================================"
