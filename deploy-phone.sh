#!/bin/bash
# VeerGame Clone - One-Click Deploy Script for Termux/Phone
# Run: bash deploy-phone.sh

set -e

echo "🚀 VeerGame Clone - Cloudflare Deploy Script"
echo "============================================="

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

step() { echo -e "\n${GREEN}▶${NC} $1"; }
warn() { echo -e "${YELLOW}⚠${NC} $1"; }
error() { echo -e "${RED}✗${NC} $1"; }

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    error "Run this from veergame-clone folder: cd ~/projects/veergame-clone && bash deploy-phone.sh"
    exit 1
fi

# Step 1: Install @cloudflare/next-on-pages
step "Installing Cloudflare adapter..."
npm install @cloudflare/next-on-pages --save-dev

# Step 2: Fix next.config.js
step "Updating next.config.js..."
cat > next.config.js << 'EOF'
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true, remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  experimental: { serverActions: { allowedOrigins: ['localhost:3000', '*.pages.dev', '*.cloudflare.dev'] } },
};
module.exports = nextConfig;
EOF

# Step 3: Update package.json scripts
step "Updating package.json scripts..."
node -e "
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json'));
pkg.scripts.build = 'next-on-pages';
pkg.scripts.preview = 'npm run build && wrangler pages dev .vercel/output/static';
pkg.scripts.deploy = 'npm run build && wrangler pages deploy .vercel/output/static';
pkg.scripts['cf:login'] = 'wrangler login';
pkg.scripts['cf:d1:create'] = 'wrangler d1 create veergame-db';
pkg.scripts['cf:kv:create'] = 'wrangler kv:namespace create SESSIONS && wrangler kv:namespace create RATE_LIMIT';
pkg.scripts['cf:r2:create'] = 'wrangler r2 bucket create veergame-files';
pkg.scripts['db:push'] = 'wrangler d1 execute veergame-db --file=./drizzle/schema.sql --remote';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
"

# Step 4: Generate Drizzle schema
step "Generating database schema..."
npm run db:generate 2>/dev/null || npx drizzle-kit generate

# Step 5: Check wrangler login
step "Checking Cloudflare login..."
if ! wrangler whoami 2>/dev/null; then
    warn "Not logged in. Opening browser for login..."
    wrangler login
fi

# Step 6: Create Cloudflare resources
step "Creating D1 database..."
DB_OUTPUT=$(wrangler d1 create veergame-db 2>&1 || true)
echo "$DB_OUTPUT"
DB_ID=$(echo "$DB_OUTPUT" | grep -oE 'database_id = "[^"]+' | cut -d'"' -f2 || true)

step "Creating KV namespaces..."
KV1=$(wrangler kv:namespace create SESSIONS 2>&1 || true)
KV2=$(wrangler kv:namespace create RATE_LIMIT 2>&1 || true)
echo "$KV1"
echo "$KV2"
SESSIONS_ID=$(echo "$KV1" | grep -oE 'id = "[^"]+"' | cut -d'"' -f2 || true)
RATE_LIMIT_ID=$(echo "$KV2" | grep -oE 'id = "[^"]+' | cut -d'"' -f2 || true)

step "Creating R2 bucket..."
R2_OUTPUT=$(wrangler r2 bucket create veergame-files 2>&1 || true)
echo "$R2_OUTPUT"

# Step 7: Update wrangler.toml with IDs
if [ -n "$DB_ID" ] && [ -n "$SESSIONS_ID" ] && [ -n "$RATE_LIMIT_ID" ]; then
    step "Updating wrangler.toml with resource IDs..."
    cat > wrangler.toml << EOF
name = "veergame-clone"
compatibility_date = "2024-12-01"
pages_build_output_dir = ".vercel/output/static"

[build]
command = "npm run build"

[dev]
command = "npm run dev"

# Cloudflare D1 Database
[[d1_databases]]
binding = "DB"
database_name = "veergame-db"
database_id = "$DB_ID"

# KV for sessions
[[kv_namespaces]]
binding = "SESSIONS"
id = "$SESSIONS_ID"

# KV for rate limiting
[[kv_namespaces]]
binding = "RATE_LIMIT"
id = "$RATE_LIMIT_ID"

# R2 for file uploads
[[r2_buckets]]
binding = "FILES"
bucket_name = "veergame-files"
EOF
    echo "✓ wrangler.toml updated with IDs"
else
    warn "Could not extract all IDs. You'll need to manually update wrangler.toml"
    echo "D1 ID: $DB_ID"
    echo "SESSIONS ID: $SESSIONS_ID"
    echo "RATE_LIMIT ID: $RATE_LIMIT_ID"
fi

# Step 8: Push database schema
if [ -n "$DB_ID" ]; then
    step "Pushing database schema to Cloudflare D1..."
    wrangler d1 execute veergame-db --file=./drizzle/schema.sql --remote
fi

# Step 9: Generate JWT secret
step "Generating JWT secret..."
JWT_SECRET=$(openssl rand -hex 32 2>/dev/null || node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
echo "JWT_SECRET=$JWT_SECRET"

echo ""
echo "============================================="
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo "============================================="
echo ""
echo "Next steps:"
echo "1. Go to Cloudflare Dashboard > Pages > veergame-clone > Settings > Environment Variables"
echo "2. Add these variables:"
echo "   - JWT_SECRET = $JWT_SECRET"
echo "   - APP_URL = https://veergame-clone.pages.dev"
echo "   - (Optional) Razorpay/Stripe keys if using payments"
echo ""
echo "3. Deploy with:"
echo -e "   ${YELLOW}npm run deploy${NC}"
echo ""
echo "4. Your site will be live at:"
echo -e "   ${GREEN}https://veergame-clone.pages.dev${NC}"
echo ""
echo "To test locally first:"
echo -e "   ${YELLOW}npm run preview${NC}"
echo "   Then open http://localhost:8788"