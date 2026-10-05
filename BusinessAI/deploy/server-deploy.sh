#!/bin/bash
set -e

# ═══════════════════════════════════════════════════════════════
# Automated VPS Deployment Script for BusinessAI (ai.businessexperts.asia)
# ═══════════════════════════════════════════════════════════════

echo "=================================================="
echo "🚀 Starting BusinessAI VPS Automated Deployment"
echo "=================================================="

# 1. Install Docker & Docker Compose if missing (First-run auto-install)
if ! command -v docker &> /dev/null; then
    echo "📦 Docker not found. Installing Docker CE & Docker Compose..."
    apt-get update -y
    apt-get install -y ca-certificates curl gnupg lsb-release rsync
    mkdir -p /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg --yes
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
    apt-get update -y
    apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin docker-compose
    systemctl enable docker
    systemctl start docker
    echo "✅ Docker installed successfully."
fi

# Ensure docker daemon is active
if ! systemctl is-active --quiet docker; then
    echo "⚡ Starting Docker service..."
    systemctl start docker
fi

# 2. Ensure shared external Docker network exists (giftme_app)
echo "🌐 Checking Docker networks..."
if ! docker network ls | grep -q "giftme_app"; then
    echo "Creating external network 'giftme_app' for shared Caddy..."
    docker network create giftme_app || true
fi

# 3. Navigate to application root
cd /var/www/BusinessAI || cd /var/www/Business_Experts || cd "$(dirname "$0")/.."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️ Warning: .env file missing in project root. Copying .env.example..."
    cp .env.example .env
fi

# 4. Build and start containers
echo "🔨 Building and starting project containers via Docker Compose..."
docker compose up -d --build --remove-orphans

# 5. Reload Shared Caddy reverse proxy if running on host
echo "🔄 Checking shared Caddy reverse proxy container..."
if docker ps --format '{{.Names}}' | grep -q "giftme-caddy-1"; then
    echo "Reloading Caddy in giftme-caddy-1 container..."
    docker exec giftme-caddy-1 caddy reload --config /etc/caddy/Caddyfile || true
elif docker ps --format '{{.Names}}' | grep -q "caddy"; then
    echo "Reloading Caddy container..."
    docker exec $(docker ps -q --filter "name=caddy") caddy reload || true
fi

# 6. Service Status & Health Verification
echo "🔍 Checking container status..."
docker compose ps

echo "⏳ Waiting 15s for backend and database initialization..."
sleep 15

# Verify services
echo "📊 Checking backend logs..."
docker compose logs --tail=20 backend || true

# 7. Cleanup dangling build artifacts to save disk space on VPS
echo "🧹 Cleaning up dangling build cache..."
docker image prune -f

echo "=================================================="
echo "🎉 Deployment completed successfully!"
echo "Main Public Site:  https://ai.businessexperts.asia"
echo "Admin Panel:       https://admin.ai.businessexperts.asia"
echo "Backend API:       https://api.ai.businessexperts.asia"
echo "=================================================="
