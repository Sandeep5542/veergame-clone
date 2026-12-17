#!/bin/bash
# VeerGame Clone — Cloudflare Pages Deployment Script
# Run this after setting up Cloudflare account and configuring secrets

set -e

echo "🚀 VeerGame Clone - Cloudflare Deployment"
echo "========================================="

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler not found. Installing..."
    npm install -g wrangler
fi

# Check if logged in
echo "📋 Checking Cloudflare authentication..."
if ! wrangler whoami &> /dev/null; then
    echo "🔐 Please log in to Cloudflare..."
    wrangler login
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Generate database schema
echo "🗄️  Generating database migrations..."
npm run db:generate

# Build the project
echo "🔨 Building for production..."
npm run build

# Deploy to Cloudflare Pages
echo "☁️  Deploying to Cloudflare Pages..."
if [ "$1" == "preview" ]; then
    wrangler pages deploy .vercel/output/static --branch=preview --project-name=veergame-clone
else
    wrangler pages deploy .vercel/output/static --project-name=veergame-clone
fi

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📝 Next steps:"
echo "1. Configure environment variables in Cloudflare Dashboard:"
echo "   - RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET"
echo "   - STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET"
echo "   - BLOCKBEE_API_KEY, BLOCKBEE_CALLBACK_SECRET"
echo "   - TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SID"
echo "   - MSG91_AUTH_KEY (for India SMS)"
echo "   - RESEND_API_KEY"
echo "   - POSTHOG_API_KEY, NEXT_PUBLIC_POSTHOG_HOST"
echo "   - JWT_SECRET (generate with: openssl rand -base64 32)"
echo "   - APP_URL (your Cloudflare Pages URL)"
echo ""
echo "2. Set up D1 database:"
echo "   wrangler d1 create veergame-db"
echo "   wrangler d1 execute veergame-db --file=./drizzle/0001_initial_schema.sql"
echo ""
echo "3. Create KV namespaces:"
echo "   wrangler kv:namespace create SESSIONS"
echo "   wrangler kv:namespace create RATE_LIMIT"
echo ""
echo "4. Create R2 bucket:"
echo "   wrangler r2 bucket create veergame-files"
echo ""
echo "5. Update wrangler.toml with the IDs from above steps"
echo ""
echo "6. Configure custom domain in Cloudflare Pages dashboard"
echo ""
echo "🎉 Your VeerGame Clone will be live at https://veergame-clone.pages.dev"