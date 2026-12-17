# VeerGame Clone — Architecture

**Generated from:** `replica/recon.md` and `replica/features.csv`  
**Date:** 2026-12-17

---

## 1. Stack Choices

| Layer | Choice | Why |
|-------|--------|-----|
| **Web App** | Next.js 14 (App Router) + TypeScript | Best React DX, server components for SEO/landing, API routes for webhooks, great Vercel integration |
| **Styling** | Tailwind CSS + design tokens (from `/replica-design`) | Utility-first, matches mobile-first SPA, tokens ensure consistency |
| **Mobile** | Expo (React Native) + Expo Router | Share ~70% logic with web, native performance, OTA updates |
| **Database** | Postgres on Neon (serverless) | Branch preview DBs, auto-scaling, pgvector for future, cheap at zero users |
| **ORM** | Drizzle ORM | Type-safe, fast, SQL-like, great migration tooling, works with Neon |
| **Auth** | Auth.js (NextAuth v5) + Supabase Auth adapter | Own user table, credentials + OTP providers, session in DB, works with Drizzle |
| **Payments (Fiat)** | Razorpay (UPI, Cards, Netbanking) + Stripe (Intl cards) | Razorpay best for India UPI/bank; Stripe for global; both have webhooks |
| **Payments (Crypto)** | Custom USDT (TRC20/ERC20) via BlockBee or NowPayments | No KYC, instant confirmation, webhook-based |
| **Email** | Resend | React Email templates, great deliverability, generous free tier |
| **SMS/OTP** | Twilio Verify or MSG91 (India) | Reliable OTP delivery, template management |
| **Jobs** | Inngest | Type-safe functions, retries, cron, event-driven, works on Vercel |
| **Files** | Cloudflare R2 | S3-compatible, zero egress, cheap, for KYC uploads, avatars |
| **Realtime** | Supabase Realtime (Postgres changes) | Balance updates, bet results, notifications without extra infra |
| **Hosting** | Vercel (web) + Expo EAS (mobile) | Zero-config, preview deployments, edge functions |
| **Analytics** | PostHog (self-hosted on Fly) | Product analytics, feature flags, session replay, privacy-friendly |

**One database. No microservices.** The clone needs the original's features, not its architecture.

---

## 2. Database Schema (Postgres + Drizzle)

See `replica/schema.sql` for full SQL. Summary of tables:

```typescript
// Core
users, wallets, transactions, recharge_orders, withdraw_orders
bank_accounts, upi_accounts, usdt_addresses

// Games
games, game_issues, bets, game_configs

// Promotions & VIP
promotions, commission_records, vip_levels, vip_records, strong_boxes

// System
announcements, admin_users, kyc_appeals, payment_channels, notification_preferences
```

**Key constraints enforced at DB level:**
- `wallets.user_id` unique (one wallet per user)
- `transactions`: check constraint on `type` enum, `status` enum
- `recharge_orders`: unique `user_id + reference_id` for idempotency
- `withdraw_orders`: check `actual_amount <= amount`, status enum
- `bets`: unique `user_id + game_id + issue_number + bet_content_hash` (prevent duplicate bets)
- `game_issues`: unique `game_id + issue_number`, exclusion constraint on time overlaps
- `vip_records`: unique `user_id + date` (one record per day)
- RLS policies on all user-owned tables

**Indexes on every FK + filter/sort columns:** `user_id`, `status`, `created_at`, `game_id`, `issue_number`, `type`, `currency`.

---

## 3. API Routes (Next.js App Router)

| Method | Path | Description | Auth | Flow |
|--------|------|-------------|------|------|
| **Auth** |
| POST | `/api/auth/register` | Register with phone + OTP | public | F01 |
| POST | `/api/auth/login` | Login with phone/password + OTP | public | F01 |
| POST | `/api/auth/forgot-password` | Request reset OTP | public | F01 |
| POST | `/api/auth/reset-password` | Reset with OTP | public | F01 |
| POST | `/api/auth/2fa/enable` | Enable Google 2FA | user | F13 |
| POST | `/api/auth/2fa/disable` | Disable 2FA | user | F13 |
| POST | `/api/auth/2fa/verify` | Verify 2FA code | user | F13 |
| **User Profile** |
| GET | `/api/user/profile` | Get profile, balance, VIP | user | F02-F13 |
| PATCH | `/api/user/profile` | Update nickname, avatar | user | F13 |
| PATCH | `/api/user/password` | Change login password | user | F13 |
| PATCH | `/api/user/phone` | Change bound phone | user | F13 |
| PATCH | `/api/user/email` | Bind/change email | user | F13 |
| **Wallet** |
| GET | `/api/wallet` | Get balances (INR, USDT, ARB) | user | F02-F05 |
| GET | `/api/wallet/transactions` | Paginated, filterable history | user | F08 |
| **Deposits** |
| POST | `/api/wallet/deposit/upi` | Create UPI recharge order | user | F02 |
| POST | `/api/wallet/deposit/bank` | Create bank transfer order | user | F04 |
| POST | `/api/wallet/deposit/usdt` | Create USDT deposit address | user | F03 |
| POST | `/api/wallet/deposit/c2c` | Create C2C order | user | F02 |
| POST | `/api/wallet/deposit/upi/verify` | Submit UTR for manual review | user | F02 |
| GET | `/api/wallet/deposit/history` | Deposit history | user | F08 |
| GET | `/api/wallet/deposit/:id` | Deposit detail | user | F08 |
| **Withdrawals** |
| POST | `/api/wallet/withdraw` | Create withdrawal request | user | F05 |
| POST | `/api/wallet/withdraw/bank` | Add bank account | user | F05 |
| POST | `/api/wallet/withdraw/upi` | Add UPI ID | user | F05 |
| POST | `/api/wallet/withdraw/usdt` | Add USDT address | user | F05 |
| GET | `/api/wallet/withdraw/history` | Withdrawal history | user | F08 |
| GET | `/api/wallet/withdraw/:id` | Withdrawal detail | user | F08 |
| **Games** |
| GET | `/api/games` | List active games with config | user | F06-F07 |
| GET | `/api/games/:code/current-issue` | Current open issue | user | F06-F07 |
| POST | `/api/games/:code/bet` | Place bet | user | F06-F07 |
| GET | `/api/games/:code/history` | My bet records | user | F06-F07 |
| GET | `/api/games/:code/records/:issue` | Issue result detail | user | F06-F07 |
| **Promotions** |
| GET | `/api/promotions` | List active promotions | user | F09 |
| GET | `/api/promotions/commission` | My commission records | user | F09 |
| GET | `/api/promotions/invitation` | My invite code, QR, team | user | F09 |
| GET | `/api/promotions/team-report` | Downline performance | user | F09 |
| POST | `/api/promotions/signin` | Claim daily sign-in | user | F09 |
| POST | `/api/promotions/redeem-gift` | Redeem gift code | user | F09 |
| **VIP** |
| GET | `/api/vip` | My VIP level, progress, rebates | user | F10 |
| POST | `/api/vip/claim-rebate` | Claim daily/weekly/monthly | user | F10 |
| **Strong Box** |
| GET | `/api/strongbox` | My savings products | user | F11 |
| POST | `/api/strongbox/deposit` | Deposit into Strong Box | user | F11 |
| POST | `/api/strongbox/withdraw` | Withdraw (after maturity) | user | F11 |
| **Jackpot / Turntable** |
| GET | `/api/jackpot` | Current jackpot state | user | F12 |
| POST | `/api/jackpot/play` | Play jackpot | user | F12 |
| GET | `/api/turntable` | Turntable state | user | F12 |
| POST | `/api/turntable/spin` | Spin wheel | user | F12 |
| **Notifications** |
| GET | `/api/notifications` | List notifications | user | F13 |
| PATCH | `/api/notifications/:id/read` | Mark read | user | F13 |
| **Settings** |
| GET | `/api/settings/languages` | Available languages | public | F13 |
| **Admin** (role: admin/finance/support) |
| GET | `/api/admin/dashboard` | Stats overview | admin | F14-F17 |
| GET | `/api/admin/users` | Paginated user list | admin | F14 |
| GET | `/api/admin/users/:id` | User detail + wallet | admin | F14 |
| PATCH | `/api/admin/users/:id` | Ban/unban, edit | admin | F14 |
| GET | `/api/admin/deposits` | Pending deposits | admin/finance | F14 |
| PATCH | `/api/admin/deposits/:id` | Approve/reject deposit | admin/finance | F14 |
| GET | `/api/admin/withdrawals` | Pending withdrawals | admin/finance | F15 |
| PATCH | `/api/admin/withdrawals/:id` | Approve/reject withdrawal | admin/finance | F15 |
| GET | `/api/admin/games` | Game configs | admin | F16 |
| PATCH | `/api/admin/games/:code` | Update odds, status | admin | F16 |
| GET | `/api/admin/promotions` | Promotion configs | admin | F17 |
| PATCH | `/api/admin/promotions/:id` | Update rates, tiers | admin | F17 |
| GET | `/api/admin/payments/channels` | Payment channel config | admin | F17 |
| PATCH | `/api/admin/payments/channels/:id` | Update UPI/bank/USDT | admin | F17 |
| GET | `/api/admin/kyc/appeals` | KYC appeals queue | admin | F14 |
| PATCH | `/api/admin/kyc/appeals/:id` | Review appeal | admin | F14 |
| GET | `/api/admin/announcements` | Manage banners/notifications | admin | F17 |
| POST | `/api/admin/announcements` | Create announcement | admin | F17 |

**Webhooks (public, no auth, verified by signature):**
| Method | Path | Provider | Purpose |
|--------|------|----------|---------|
| POST | `/api/webhooks/razorpay` | Razorpay | UPI/Card payment confirmation |
| POST | `/api/webhooks/stripe` | Stripe | Intl card payment confirmation |
| POST | `/api/webhooks/blockbee` | BlockBee/NowPayments | USDT deposit confirmation |
| POST | `/api/webhooks/twilio` | Twilio Verify | OTP delivery status |
| POST | `/api/webhooks/msg91` | MSG91 | OTP delivery status (India) |

**Background Jobs (Inngest):**
| Job | Schedule/Trigger | Purpose |
|-----|------------------|---------|
| `game-issue-cycle` | Every 1-5 min per game | Open/close issues, draw results, settle bets |
| `vip-rebate-calc` | Daily 00:05 UTC | Calculate & credit daily/weekly/monthly rebates |
| `strongbox-interest` | Daily 00:10 UTC | Credit interest on matured Strong Boxes |
| `commission-settle` | Real-time on bet settle | Credit referral commissions |
| `deposit-timeout` | 15 min after order created | Auto-cancel expired recharge orders |
| `withdrawal-process` | Every 5 min | Auto-process approved withdrawals (crypto) |
| `kyc-appeal-reminder` | Daily 09:00 UTC | Notify admins of pending appeals >24h |
| `cleanup-expired-sessions` | Hourly | Remove expired auth tokens |
| `balance-sync` | Every 30 sec | Push realtime balance via Supabase |

---

## 4. The Parts That Bite

| Risk | Mitigation |
|------|------------|
| **Race conditions on bet placement** | DB unique constraint on `(user_id, game_id, issue_number, bet_hash)`; optimistic locking on wallet balance |
| **Double-deposit via webhook retry** | Idempotency key on `recharge_orders.reference_id`; webhook handler checks `status` before processing |
| **Double-withdrawal approval** | Row-level lock (`SELECT FOR UPDATE`) on withdrawal row during approve; status check in transaction |
| **Game result manipulation** | Provably fair: server seed + client seed + nonce → hash; publish server seed hash before betting opens |
| **Time zones / DST** | All timestamps `timestamptz` in UTC; game schedules stored as UTC cron; display in user's TZ |
| **UPI intent deep-link failures** | Fallback to QR code + manual UTR submit; detect app installed via universal links |
| **USDT network confusion (TRC20 vs ERC20)** | Separate deposit addresses per network; validate on-chain before credit |
| **High-volume bet settlement** | Batch insert bets; async settlement via Inngest; Redis lock per issue |
| **Admin action audit trail** | Immutable `admin_actions` table (append-only); every PATCH/POST logs actor, before, after |
| **KYC/AML compliance** | Configurable thresholds: auto-flag withdrawals >₹50k; require KYC for first withdrawal |
| **Rate limiting** | Per-IP + per-user on auth, bet, deposit endpoints; stricter on withdrawal |
| **GDPR / Data deletion** | `/api/user/delete` → anonymize PII, keep financial records (legal), revoke sessions |
| **Realtime balance sync** | Supabase Realtime on `wallets` + `transactions`; fallback polling if WS fails |
| **Mobile app store compliance** | No real-money gambling in Play Store/App Store → PWA + sideload APK; geo-block restricted regions |

---

## 5. Build Order (Milestones)

### M0: Vertical Slice (Week 1-2)
**Goal:** Sign up → Deposit (UPI) → Play WinGo → See result → Withdraw
| Screens | Tables | Routes |
|---------|--------|--------|
| S01, S02, S03, S05, S06, S07, S13, S10 | users, wallets, transactions, recharge_orders, withdraw_orders, bank_accounts, games, game_issues, bets | `/api/auth/*`, `/api/wallet`, `/api/wallet/deposit/upi`, `/api/wallet/withdraw`, `/api/games/wingo/*` |

### M1: Must-Haves — Wallet & Core Games (Week 3-5)
| Area | Screens | Tables | Routes |
|------|---------|--------|--------|
| All deposit methods | S07, S08 | + usdt_addresses, upi_accounts | + `/api/wallet/deposit/*` |
| All withdraw methods | S09, S10 | + withdraw_orders detail | + `/api/wallet/withdraw/*` |
| Transaction history | S11 | transactions | `/api/wallet/transactions` |
| WinGo, K3, 5D, TrxWinGo | S12-S16, S21 | games, game_issues, bets | `/api/games/*` |
| Auth: 2FA, forgot pwd | S02, S04, S33 | users (2fa fields) | `/api/auth/2fa/*`, `/api/auth/forgot-*` |

### M2: Must-Haves — Promotions & VIP (Week 6-7)
| Area | Screens | Tables | Routes |
|------|---------|--------|--------|
| Referral commission | S23, S24 | commission_records | `/api/promotions/commission`, `/api/promotions/invitation` |
| Daily sign-in, gift codes | S37, S39 | promotions (signin type) | `/api/promotions/signin`, `/api/promotions/redeem-gift` |
| VIP levels & rebates | S26 | vip_levels, vip_records | `/api/vip`, `/api/vip/claim-rebate` |
| Team report | S25 | commission_records (tree) | `/api/promotions/team-report` |

### M3: Should-Haves — More Games & Features (Week 8-9)
| Area | Screens | Tables | Routes |
|------|---------|--------|--------|
| VideoWinGo, MotoRace, Bingo18, 4D/5D, ChangLong | S17-S20 | + game configs | + `/api/games/*` |
| Strong Box | S27 | strong_boxes | `/api/strongbox/*` |
| Super Jackpot, Turntable | S28, S29 | promotions (jackpot type) | `/api/jackpot/*`, `/api/turntable/*` |
| Notifications, Settings | S30-S34, S40 | announcements, notification_preferences | `/api/notifications`, `/api/settings/*` |

### M4: Admin Panel (Week 10-11)
| Area | Screens | Tables | Routes |
|------|---------|--------|--------|
| Dashboard, User mgmt | S43, S44 | admin_users, users | `/api/admin/dashboard`, `/api/admin/users/*` |
| Deposit/Withdraw approve | S45 | recharge_orders, withdraw_orders | `/api/admin/deposits/*`, `/api/admin/withdrawals/*` |
| Game config, Odds | S46 | games, game_configs | `/api/admin/games/*` |
| Promo/VIP config | S47 | promotions, vip_levels | `/api/admin/promotions/*` |
| Payment channels | S48 | payment_channels | `/api/admin/payments/*` |
| KYC appeals | S49 | kyc_appeals | `/api/admin/kyc/*` |
| Announcements | S50 | announcements | `/api/admin/announcements/*` |

### M5: Polish & Hardening (Week 12-13)
- Realtime balance (Supabase Realtime)
- PWA manifest, service worker
- Rate limiting, WAF rules
- Load testing, chaos testing (Inngest retries)
- Admin audit logs, GDPR deletion
- Mobile app build (Expo EAS)
- `/replica-design` → design tokens, components
- `/replica-brand` → name, palette, logo, sweep

### M6: Launch Prep (Week 14)
- `/replica-test` → E2E test all flows
- `/replica-diff` → parity score vs original
- `/replica-entrepreneur` → review gaps, positioning
- `/replica-launch` → landing, pricing, store listing
- `/replica-deploy` → production, DNS, monitoring

---

## 6. Summary

| Metric | Value |
|--------|-------|
| **Stack** | Next.js 14 + TypeScript, Tailwind, Neon Postgres, Drizzle, Auth.js, Razorpay/Stripe/BlockBee, Inngest, Supabase Realtime, Vercel |
| **Tables** | 22 |
| **API Routes** | 65+ (user) + 20 (admin) + 5 webhooks + 9 background jobs |
| **Riskiest Parts** | 1) Provably fair RNG + real-time bet settlement at scale 2) Multi-gateway payment orchestration (UPI + Bank + USDT + C2C) with idempotency 3) Admin approval workflows with audit trail & race-condition-free state machines |
| **Next Step** | `/replica-design` — rebuild design system as tokens + component specs |

---

**Files created:**
- `replica/architecture.md` (this file)
- `replica/schema.sql` (full DDL with RLS policies)
- `replica/api-routes.ts` (typed route definitions for frontend)