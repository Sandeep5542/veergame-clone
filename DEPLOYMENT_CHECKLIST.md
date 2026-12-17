# VeerGame Clone — Cloudflare Deployment Checklist

## ✅ Pre-Deployment (Do Once)

### 1. Cloudflare Account Setup
- [ ] Create Cloudflare account at dash.cloudflare.com
- [ ] Note your Account ID (right sidebar)

### 2. Create Cloudflare Resources
```bash
# D1 Database
wrangler d1 create veergame-db
# → Copy database_id to wrangler.toml

# KV Namespaces
wrangler kv:namespace create SESSIONS
wrangler kv:namespace create RATE_LIMIT
# → Copy IDs to wrangler.toml

# R2 Bucket
wrangler r2 bucket create veergame-files
```

### 3. Configure wrangler.toml
Update with your actual IDs:
```toml
[[d1_databases]]
binding = "DB"
database_name = "veergame-db"
database_id = "YOUR_DATABASE_ID_HERE"

[[kv_namespaces]]
binding = "SESSIONS"
id = "YOUR_SESSIONS_KV_ID"

[[kv_namespaces]]
binding = "RATE_LIMIT"
id = "YOUR_RATE_LIMIT_KV_ID"

[[r2_buckets]]
binding = "FILES"
bucket_name = "veergame-files"
```

### 4. Apply Database Schema
```bash
# Generate migrations from Drizzle schema
npm run db:generate

# Apply to D1
wrangler d1 execute veergame-db --file=./drizzle/0001_initial_schema.sql --remote
```

## 🔐 Environment Variables (Set in Cloudflare Pages Dashboard)

Go to: **Pages → veergame-clone → Settings → Environment variables**

### Required (Production)
| Variable | Example | Source |
|----------|---------|--------|
| `JWT_SECRET` | `openssl rand -base64 32` | Generate locally |
| `APP_URL` | `https://your-domain.pages.dev` | Your Pages URL |
| `RAZORPAY_KEY_ID` | `rzp_live_xxx` | Razorpay Dashboard |
| `RAZORPAY_KEY_SECRET` | `xxx` | Razorpay Dashboard |
| `RAZORPAY_WEBHOOK_SECRET` | `xxx` | Razorpay Webhook Settings |
| `STRIPE_SECRET_KEY` | `sk_live_xxx` | Stripe Dashboard |
| `STRIPE_WEBHOOK_SECRET` | `whsec_xxx` | Stripe Webhook Settings |
| `BLOCKBEE_API_KEY` | `xxx` | BlockBee Dashboard |
| `BLOCKBEE_CALLBACK_SECRET` | `xxx` | BlockBee Settings |
| `TWILIO_ACCOUNT_SID` | `ACxxx` | Twilio Console |
| `TWILIO_AUTH_TOKEN` | `xxx` | Twilio Console |
| `TWILIO_VERIFY_SID` | `VAxxx` | Twilio Verify Service |
| `MSG91_AUTH_KEY` | `xxx` | MSG91 Dashboard |
| `RESEND_API_KEY` | `re_xxx` | Resend Dashboard |
| `POSTHOG_API_KEY` | `phc_xxx` | PostHog Project Settings |

### Webhook URLs to Configure

After deployment, configure these webhook URLs in each provider:

| Provider | Webhook URL | Events |
|----------|-------------|--------|
| Razorpay | `https://your-domain.pages.dev/api/webhooks/razorpay` | payment.captured, payment.failed |
| Stripe | `https://your-domain.pages.dev/api/webhooks/stripe` | payment_intent.succeeded, payment_intent.payment_failed |
| BlockBee | `https://your-domain.pages.dev/api/webhooks/blockbee` | Payment confirmation |
| Twilio | `https://your-domain.pages.dev/api/webhooks/twilio` | OTP delivery status |

## 🚀 Deployment Commands

### Automated (Recommended)
```bash
# Production
./scripts/deploy-cloudflare.sh

# Preview (for PRs)
./scripts/deploy-cloudflare.sh preview
```

### Manual
```bash
# Build
npm run build

# Deploy
wrangler pages deploy .vercel/output/static --project-name=veergame-clone

# Deploy preview branch
wrangler pages deploy .vercel/output/static --project-name=veergame-clone --branch=preview-123
```

## 🌐 Custom Domain

1. **Pages → veergame-clone → Custom domains**
2. **Add domain** → Enter your domain (e.g., `game.yourdomain.com`)
3. **Verify DNS** → Cloudflare will show CNAME records to add
4. **SSL/TLS** → Set to "Full (Strict)" in SSL/TLS tab

## ✅ Post-Deployment Verification

### Functional Tests
- [ ] Landing page loads at `https://your-domain.pages.dev`
- [ ] Register new account with OTP
- [ ] Login with phone/password
- [ ] Deposit via UPI (test with small amount)
- [ ] Play WinGo game (place bet, wait for result)
- [ ] Check transaction history
- [ ] Withdraw to bank/UPI
- [ ] Claim daily sign-in bonus
- [ ] Check VIP progress
- [ ] Admin panel access (create admin user first)

### Admin User Creation
```bash
# Create superadmin via D1
wrangler d1 execute veergame-db --remote --command="
INSERT INTO admin_users (id, username, password_hash, role, permissions)
VALUES (
  'admin-001',
  'superadmin',
  '\$2a\$12\$hashedpasswordhere',
  'super',
  '[\"*\"]'
);
"
# Generate hash: node -e "console.log(require('bcryptjs').hashSync('your-password', 12))"
```

### Monitoring
- [ ] Check **Pages → veergame-clone → Analytics** for errors
- [ ] Set up **PostHog** for user analytics
- [ ] Configure **Cloudflare Logs** for API debugging
- [ ] Set up **Uptime monitoring** (UptimeRobot, BetterStack)

## 🔧 Troubleshooting

### Build Fails
```bash
# Clear cache
rm -rf .vercel node_modules/.cache
npm run build
```

### Database Errors
```bash
# Check D1 connection
wrangler d1 execute veergame-db --remote --command="SELECT 1;"

# View logs
wrangler tail --format=pretty
```

### Webhook Failures
- Check webhook signatures match
- Verify raw body parsing (Next.js needs `export const config = { api: { bodyParser: false } }`)
- Check Cloudflare Pages function logs

### Auth Issues
- Verify JWT_SECRET is set and consistent
- Check cookie domain settings for custom domain
- Ensure `APP_URL` matches deployment URL

## 📞 Support Commands

```bash
# View deployment logs
wrangler pages deployment list --project-name=veergame-clone

# Tail real-time logs
wrangler tail --format=pretty

# Run D1 query
wrangler d1 execute veergame-db --remote --command="SELECT * FROM users LIMIT 5;"

# List KV keys
wrangler kv:key list --binding=SESSIONS

# Check R2 objects
wrangler r2 object list veergame-files
```

## 🎯 Go-Live Checklist

- [ ] All environment variables set in Cloudflare
- [ ] D1 database migrated and verified
- [ ] KV namespaces created and bound
- [ ] R2 bucket created and bound
- [ ] Webhooks configured in all payment providers
- [ ] Custom domain configured and SSL working
- [ ] Admin user created and can access panel
- [ ] Test deposit → game → withdraw flow works
- [ ] Error monitoring configured (PostHog/Sentry)
- [ ] Backup strategy for D1 (automatic with Cloudflare)
- [ ] Team access configured in Cloudflare

---

**Once all ✅ are checked, your VeerGame Clone is live! 🎉**