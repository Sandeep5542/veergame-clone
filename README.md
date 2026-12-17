# VeerGame Clone

A clean-room clone of a gaming platform with wallet, real-time games, promotions, VIP system, and admin panel. Built with Next.js 14, TypeScript, Tailwind CSS, Drizzle ORM, and Cloudflare.

## 🏗️ Architecture

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14 (App Router) + TypeScript + React 18 |
| **Styling** | Tailwind CSS + Design Tokens (WCAG AA compliant) |
| **Database** | Cloudflare D1 (SQLite) + Drizzle ORM |
| **Auth** | JWT (jose) + bcrypt + OTP (Twilio/MSG91) |
| **Payments** | Razorpay (UPI/Bank/Cards), Stripe (Intl), BlockBee (USDT) |
| **Email** | Resend |
| **Jobs** | Inngest |
| **Realtime** | Supabase Realtime |
| **Files** | Cloudflare R2 |
| **Hosting** | Cloudflare Pages |
| **Analytics** | PostHog |

## 📁 Project Structure

```
veergame-clone/
├── replica/                    # Recon & Architecture artifacts
│   ├── recon.md               # Screen inventory, flows, data model
│   ├── features.csv           # Prioritized feature matrix
│   ├── architecture.md        # Stack, API routes, milestones
│   ├── schema.sql             # Full Postgres/SQLite schema
│   ├── api-routes.ts          # Typed API route definitions
│   └── design/                # Design system
│       ├── tokens.json        # Design tokens (colors, spacing, etc.)
│       ├── tokens.css         # CSS custom properties
│       ├── components.md      # 40+ component specifications
│       └── contrast.py        # WCAG contrast validator
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   ├── globals.css        # Global styles + tokens
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   └── ui/                # Primitive UI components
│   ├── db/                    # Database layer
│   │   ├── schema.ts          # Drizzle schema (SQLite)
│   │   └── client.ts          # DB client factory
│   ├── lib/                   # Utilities
│   │   └── auth.ts            # Auth helpers
│   └── middleware.ts          # Auth middleware
├── public/                    # Static assets
├── scripts/                   # Deployment scripts
├── .github/workflows/         # CI/CD
├── wrangler.toml              # Cloudflare config
├── tailwind.config.ts         # Tailwind mapped to tokens
├── drizzle.config.ts          # Drizzle config
└── package.json
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Cloudflare account
- (Optional) Cloudflare D1, KV, R2 for full features

### Local Development

```bash
# Clone and install
git clone <your-repo>
cd veergame-clone
npm install

# Copy environment template
cp .env.example .env.local
# Edit .env.local with your keys

# Generate database migrations
npm run db:generate

# Push schema to local SQLite
npm run db:push

# Start dev server
npm run dev
```

Open http://localhost:3000

### Cloudflare Deployment

```bash
# Make script executable (already done)
chmod +x scripts/deploy-cloudflare.sh

# Run deployment
./scripts/deploy-cloudflare.sh

# Or for preview deployment
./scripts/deploy-cloudflare.sh preview
```

### Manual Cloudflare Setup

1. **Create D1 Database:**
   ```bash
   wrangler d1 create veergame-db
   # Copy the database_id to wrangler.toml
   ```

2. **Apply Migrations:**
   ```bash
   wrangler d1 execute veergame-db --file=./drizzle/0001_initial_schema.sql
   ```

3. **Create KV Namespaces:**
   ```bash
   wrangler kv:namespace create SESSIONS
   wrangler kv:namespace create RATE_LIMIT
   # Copy IDs to wrangler.toml
   ```

4. **Create R2 Bucket:**
   ```bash
   wrangler r2 bucket create veergame-files
   ```

5. **Set Environment Variables in Cloudflare Dashboard:**
   - Go to Pages > veergame-clone > Settings > Environment variables
   - Add all variables from `.env.example`

6. **Configure Custom Domain:**
   - Pages > veergame-clone > Custom domains > Add domain

## 🔐 Required API Keys

| Service | Purpose | Required |
|---------|---------|----------|
| Razorpay | UPI, Bank, Cards (India) | Yes |
| Stripe | International Cards | Yes |
| BlockBee | USDT TRC20/ERC20 | Yes |
| Twilio Verify | OTP (Global) | Yes |
| MSG91 | OTP (India) | Recommended |
| Resend | Transactional Email | Yes |
| PostHog | Analytics | Recommended |

## 🗄️ Database Schema

22 tables covering:
- **Users & Auth:** users, wallets, sessions, 2FA
- **Transactions:** transactions, recharge_orders, withdraw_orders
- **Payment Methods:** bank_accounts, upi_accounts, usdt_addresses
- **Games:** games, game_issues, bets (9 game types)
- **Promotions:** promotions, commission_records, vip_levels, strong_boxes
- **Admin:** admin_users, admin_actions, kyc_appeals, payment_channels
- **System:** announcements, notification_preferences

Full schema in `replica/schema.sql` and `src/db/schema.ts`

## 🎨 Design System

- **Tokens:** `replica/design/tokens.json` — colors, typography, spacing, radius, shadows, motion
- **CSS:** `replica/design/tokens.css` — CSS custom properties
- **Tailwind:** `tailwind.config.ts` — mapped to tokens
- **Components:** `replica/design/components.md` — 40+ component specs
- **WCAG AA:** All contrast pairs validated via `contrast.py`

```bash
# Validate contrast
python3 replica/design/contrast.py
```

## 📦 API Routes

65+ routes organized by feature:

```
/api/auth/*           # Register, login, 2FA, password reset
/api/user/*           # Profile, settings
/api/wallet/*         # Balance, deposits, withdrawals, history
/api/games/*          # Game list, betting, history
/api/promotions/*     # Referrals, VIP, sign-in, jackpot
/api/admin/*          # Dashboard, users, deposits, games, promos
/api/webhooks/*       # Razorpay, Stripe, BlockBee
```

Typed definitions in `replica/api-routes.ts`

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run e2e

# Type check
npm run type-check

# Lint
npm run lint
```

## 🔄 CI/CD

GitHub Actions workflow (`.github/workflows/deploy.yml`):
- Lint, type-check, test on every PR
- Deploy preview on PR
- Deploy production on main branch merge
- Runs D1 migrations automatically

## 📋 Development Milestones

| Milestone | Weeks | Focus |
|-----------|-------|-------|
| **M0** | 1-2 | Vertical slice: Register → Deposit → Play → Withdraw |
| **M1** | 3-5 | All payment methods, core games (WinGo, K3, 5D, TrxWinGo) |
| **M2** | 6-7 | Promotions, VIP, referrals, team reports |
| **M3** | 8-9 | Remaining games, Strong Box, Jackpot, Turntable |
| **M4** | 10-11 | Admin panel (users, wallet, games, promos, KYC) |
| **M5** | 12-13 | Realtime, PWA, hardening, mobile build |
| **M6** | 14 | Launch prep, testing, parity check, deploy |

## ⚠️ What's NOT Cloned (Clean Room)

- ❌ Original brand "VeerGame" — must rebrand
- ❌ Licensed game algorithms/RNG — implement provably fair
- ❌ Payment gateway merchant accounts — use your own
- ❌ Third-party KYC providers — build/integrate alternative
- ❌ Proprietary crypto tokens (ARB) — design your own or use standard
- ❌ User database — start fresh
- ❌ Live game result feeds — need licensed data or own RNG

## 📄 License

MIT — Use freely for your own business. See `replica-skill` pack for methodology.

## 🙏 Credits

Built using the [replica-skill](https://github.com/Jakeschincariol/replica-skill) methodology — 11 skills for clean-room app cloning.