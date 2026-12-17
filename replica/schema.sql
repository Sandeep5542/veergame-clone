-- VeerGame Clone — Database Schema (Postgres + Drizzle)
-- Run as migration 0001_initial_schema.sql

-- Enable extensions
create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "pg_trgm";       -- trigram indexes for search
create extension if not exists "btree_gin";     -- GIN indexes on arrays/jsonb
create extension if not exists "citext";        -- case-insensitive text

-- ============================================================================
-- ENUMS
-- ============================================================================

create type user_status as enum ('active', 'banned', 'pending_kyc', 'frozen');
create type kyc_status as enum ('none', 'pending', 'verified', 'rejected');
create type transaction_type as enum (
  'recharge', 'withdraw', 'bet', 'win', 'commission', 'rebate', 'interest',
  'bonus', 'gift', 'refund', 'fee', 'adjustment'
);
create type transaction_status as enum ('pending', 'success', 'failed', 'cancelled', 'expired');
create type recharge_method as enum ('upi', 'bank', 'usdt', 'c2c', 'card', 'wallet');
create type withdraw_method as enum ('bank', 'upi', 'usdt', 'c2c');
create type recharge_order_status as enum ('pending', 'paid', 'confirmed', 'failed', 'cancelled', 'expired');
create type withdraw_order_status as enum (
  'pending', 'pending_review', 'approved', 'rejected', 'processing', 'completed', 'failed', 'cancelled'
);
create type game_status as enum ('active', 'maintenance', 'disabled');
create type bet_status as enum ('pending', 'won', 'lost', 'cancelled', 'refunded');
create type game_issue_status as enum ('open', 'closed', 'drawing', 'settled', 'cancelled');
create type promotion_type as enum (
  'commission', 'rebate', 'signin', 'first_recharge', 'invitation', 'turntable',
  'jackpot', 'coupon', 'gift', 'vip_rebate', 'strongbox'
);
create type vip_rebate_period as enum ('daily', 'weekly', 'monthly');
create type strongbox_status as enum ('active', 'matured', 'withdrawn', 'cancelled');
create type announcement_type as enum ('banner', 'notification', 'force_popup');
create type admin_role as enum ('super', 'finance', 'support', 'gameops');
create type payment_channel_type as enum ('upi', 'bank', 'usdt', 'c2c', 'card');
create type kyc_appeal_type as enum ('recharge', 'withdraw');
create type kyc_appeal_status as enum ('pending', 'approved', 'rejected');

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- Users
create table users (
  id uuid primary key default gen_random_uuid(),
  phone citext not null unique,
  email citext unique,
  password_hash text not null,
  google_2fa_secret text,
  google_2fa_enabled boolean not null default false,
  invite_code varchar(12) not null unique,
  parent_id uuid references users(id) on delete set null,
  vip_level int not null default 0,
  vip_exp bigint not null default 0,
  status user_status not null default 'active',
  kyc_status kyc_status not null default 'none',
  kyc_verified_at timestamptz,
  last_login_at timestamptz,
  last_login_ip inet,
  referral_commission_rate numeric(5,4) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on users (parent_id);
create index on users (invite_code);
create index on users (status);
create index on users (created_at);

-- Wallets (one per user, multi-currency)
create table wallets (
  user_id uuid primary key references users(id) on delete cascade,
  inr_balance bigint not null default 0,           -- INR paise
  usdt_balance bigint not null default 0,          -- USDT * 1e6 (6 decimals)
  arb_balance bigint not null default 0,           -- ARB * 1e8 (8 decimals)
  frozen_inr bigint not null default 0,
  frozen_usdt bigint not null default 0,
  frozen_arb bigint not null default 0,
  updated_at timestamptz not null default now()
);

-- Transactions (unified ledger)
create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type transaction_type not null,
  status transaction_status not null default 'pending',
  amount bigint not null,                          -- positive for credit, negative for debit
  currency varchar(10) not null,                   -- 'INR', 'USDT', 'ARB'
  balance_after bigint not null,                   -- snapshot after this tx
  reference_id uuid,                               -- links to recharge_order, withdraw_order, bet, etc.
  reference_type varchar(30),                      -- 'recharge_order', 'withdraw_order', 'bet', 'promotion', etc.
  method varchar(30),                              -- 'upi', 'bank', 'usdt', 'c2c', etc.
  utr varchar(50),                                 -- UPI transaction ref
  remark text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index on transactions (user_id, created_at desc);
create index on transactions (user_id, type, status);
create index on transactions (reference_id, reference_type);
create index on transactions (status) where status in ('pending', 'failed');
create index on transactions (created_at) where created_at > now() - interval '30 days';

-- Recharge Orders (deposits)
create table recharge_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  amount bigint not null,                          -- INR paise
  currency varchar(10) not null default 'INR',
  method recharge_method not null,
  status recharge_order_status not null default 'pending',
  payment_details jsonb not null default '{}',     -- {upi_id, qr_code, bank_account, usdt_address, ...}
  reference_id varchar(64) not null unique,        -- idempotency key from gateway
  utr varchar(50),                                 -- user-submitted UTR
  qr_code_url text,
  expires_at timestamptz not null,
  callback_url text,
  confirmed_at timestamptz,
  confirmed_by uuid references users(id) on delete set null,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on recharge_orders (user_id, created_at desc);
create index on recharge_orders (status) where status in ('pending', 'paid');
create index on recharge_orders (reference_id);
create index on recharge_orders (utr) where utr is not null;

-- Withdraw Orders
create table withdraw_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  amount bigint not null,                          -- requested amount in currency units
  currency varchar(10) not null,                   -- 'INR', 'USDT', 'ARB'
  method withdraw_method not null,
  status withdraw_order_status not null default 'pending',
  account_details jsonb not null,                  -- {bank_name, account_number, ifsc, upi_id, usdt_address, network, ...}
  fee bigint not null default 0,
  actual_amount bigint not null,                   -- amount - fee
  utr varchar(50),                                 -- bank/UPI ref
  tx_hash varchar(100),                            -- crypto tx hash
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamptz,
  admin_note text,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint withdraw_amount_positive check (amount > 0),
  constraint withdraw_actual_le_amount check (actual_amount <= amount)
);

create index on withdraw_orders (user_id, created_at desc);
create index on withdraw_orders (status) where status in ('pending', 'pending_review', 'approved');
create index on withdraw_orders (currency, method);

-- Bank Accounts (user saved)
create table bank_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  bank_name varchar(100) not null,
  account_number varchar(30) not null,
  ifsc varchar(15) not null,
  account_holder varchar(100) not null,
  upi_id varchar(100),
  is_default boolean not null default false,
  verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, account_number, ifsc)
);

create index on bank_accounts (user_id, is_default);

-- UPI Accounts
create table upi_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  upi_id varchar(100) not null,
  is_default boolean not null default false,
  verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, upi_id)
);

create index on upi_accounts (user_id, is_default);

-- USDT Addresses
create table usdt_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  address varchar(100) not null,
  network varchar(20) not null,                    -- 'TRC20', 'ERC20', 'BEP20'
  alias varchar(50),
  is_default boolean not null default false,
  verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, address, network)
);

create index on usdt_addresses (user_id, is_default);

-- ============================================================================
-- GAMES
-- ============================================================================

create table games (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,                -- 'wingo', 'k3', 'd5', 'trxwingo', 'videowingo', 'motorace', 'bingo18', '4d', '5d', 'changlong'
  name varchar(50) not null,
  type varchar(20) not null,                       -- 'lottery', 'instant', 'racing'
  status game_status not null default 'active',
  config jsonb not null default '{}',              -- odds, rules, bet types, limits
  min_bet bigint not null default 100,             -- INR paise
  max_bet bigint not null default 1000000,
  draw_interval_seconds int not null default 300,  -- 5 min default
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on games (status, sort_order);

-- Game Issues (each draw/round)
create table game_issues (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games(id) on delete cascade,
  issue_number varchar(50) not null,               -- e.g., '20261217001'
  status game_issue_status not null default 'open',
  open_at timestamptz not null,
  close_at timestamptz not null,
  draw_at timestamptz,
  result jsonb,                                    -- winning numbers, hash, etc.
  server_seed_hash varchar(64),                    -- provably fair: hash(server_seed)
  client_seed varchar(64),                         -- provably fair
  nonce bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (game_id, issue_number),
  constraint issue_time_order check (close_at > open_at)
);

create index on game_issues (game_id, status, close_at);
create index on game_issues (game_id, issue_number desc);
create index on game_issues (draw_at) where draw_at is not null;

-- Bets
create table bets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  game_id uuid not null references games(id) on delete cascade,
  issue_id uuid not null references game_issues(id) on delete cascade,
  issue_number varchar(50) not null,
  bet_content jsonb not null,                      -- {type: 'number', numbers: [1,5,9], mode: 'single'}
  amount bigint not null,                          -- INR paise
  currency varchar(10) not null default 'INR',
  odds numeric(10,4) not null,
  potential_win bigint not null,
  status bet_status not null default 'pending',
  result jsonb,                                    -- matched numbers, win amount, etc.
  settled_at timestamptz,
  created_at timestamptz not null default now(),
  -- Prevent duplicate bets on same issue with same content
  unique (user_id, game_id, issue_number, md5(bet_content::text))
);

create index on bets (user_id, created_at desc);
create index on bets (game_id, issue_number, status);
create index on bets (status) where status = 'pending';
create index on bets (issue_id, status);

-- ============================================================================
-- PROMOTIONS & VIP
-- ============================================================================

create table promotions (
  id uuid primary key default gen_random_uuid(),
  type promotion_type not null,
  name varchar(100) not null,
  config jsonb not null default '{}',              -- rates, tiers, rules, limits
  status boolean not null default true,
  start_at timestamptz,
  end_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on promotions (type, status);

-- Commission Records (referral earnings)
create table commission_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,      -- earner
  from_user_id uuid not null references users(id) on delete cascade, -- bettor
  level int not null,                              -- 1 = direct, 2 = sub, etc.
  amount bigint not null,                          -- INR paise
  currency varchar(10) not null default 'INR',
  bet_id uuid references bets(id) on delete set null,
  commission_rate numeric(5,4) not null,
  status transaction_status not null default 'success',
  created_at timestamptz not null default now()
);

create index on commission_records (user_id, created_at desc);
create index on commission_records (from_user_id, created_at desc);
create index on commission_records (bet_id);

-- VIP Levels
create table vip_levels (
  level int primary key,                           -- 0 = no VIP, 1-10+
  name varchar(30) not null,
  min_exp bigint not null,
  max_exp bigint,                                  -- null = unlimited
  daily_rebate_rate numeric(5,4) not null default 0,
  weekly_rebate_rate numeric(5,4) not null default 0,
  monthly_rebate_rate numeric(5,4) not null default 0,
  privileges jsonb not null default '{}',          -- {withdraw_limit, deposit_bonus, ...}
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- VIP Records (daily snapshots)
create table vip_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  level int not null references vip_levels(level),
  exp_gained bigint not null default 0,
  daily_rebate bigint not null default 0,
  weekly_rebate bigint not null default 0,
  monthly_rebate bigint not null default 0,
  record_date date not null,
  created_at timestamptz not null default now(),
  unique (user_id, record_date)
);

create index on vip_records (user_id, record_date desc);

-- Strong Box (Savings/Interest)
create table strong_boxes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  principal bigint not null,                       -- INR paise
  interest_rate numeric(5,4) not null,             -- e.g., 0.01 = 1% daily
  status strongbox_status not null default 'active',
  start_at timestamptz not null default now(),
  mature_at timestamptz not null,
  auto_renew boolean not null default false,
  withdrawn_at timestamptz,
  total_interest_paid bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on strong_boxes (user_id, status);
create index on strong_boxes (mature_at) where status = 'active';

-- ============================================================================
-- SYSTEM
-- ============================================================================

-- Announcements / Banners / Notifications
create table announcements (
  id uuid primary key default gen_random_uuid(),
  title varchar(200) not null,
  content text not null,
  type announcement_type not null,
  target varchar(20) not null default 'all',       -- 'all', 'vip', 'new', 'inactive'
  link_url text,
  image_url text,
  start_at timestamptz not null default now(),
  end_at timestamptz,
  priority int not null default 0,
  is_active boolean not null default true,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on announcements (target, is_active, start_at, end_at);
create index on announcements (type, is_active);

-- Admin Users
create table admin_users (
  id uuid primary key default gen_random_uuid(),
  username varchar(50) not null unique,
  password_hash text not null,
  role admin_role not null default 'support',
  permissions jsonb not null default '[]',         -- ['users:read', 'deposits:write', ...]
  last_login_at timestamptz,
  last_login_ip inet,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- KYC Appeals
create table kyc_appeals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type kyc_appeal_type not null,
  order_id uuid not null,                          -- recharge_order or withdraw_order
  evidence_images text[] not null default '{}',    -- R2 URLs
  status kyc_appeal_status not null default 'pending',
  admin_note text,
  reviewed_by uuid references admin_users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on kyc_appeals (status, created_at);
create index on kyc_appeals (user_id, created_at desc);

-- Payment Channels (gateway configs)
create table payment_channels (
  id uuid primary key default gen_random_uuid(),
  type payment_channel_type not null,
  provider varchar(50) not null,                   -- 'razorpay', 'stripe', 'blockbee', 'manual'
  name varchar(100) not null,
  config jsonb not null default '{}',              -- API keys, merchant IDs, endpoints
  status boolean not null default true,
  limits jsonb not null default '{}',              -- {min: 100, max: 500000, daily: 2000000}
  priority int not null default 0,
  supported_currencies varchar(10)[] not null default '{"INR"}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on payment_channels (type, status);

-- Notification Preferences
create table notification_preferences (
  user_id uuid primary key references users(id) on delete cascade,
  push_enabled boolean not null default true,
  email_enabled boolean not null default true,
  sms_enabled boolean not null default true,
  promo_push boolean not null default true,
  promo_email boolean not null default false,
  promo_sms boolean not null default false,
  transaction_push boolean not null default true,
  transaction_email boolean not null default true,
  transaction_sms boolean not null default false,
  security_push boolean not null default true,
  security_email boolean not null default true,
  security_sms boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Admin Action Audit Log (immutable)
create table admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references admin_users(id) on delete cascade,
  action varchar(50) not null,                     -- 'user.ban', 'deposit.approve', 'game.config.update', etc.
  target_type varchar(30) not null,                -- 'user', 'recharge_order', 'game', etc.
  target_id uuid not null,
  before jsonb,                                    -- state before
  after jsonb,                                     -- state after
  ip inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create index on admin_actions (admin_id, created_at desc);
create index on admin_actions (target_type, target_id);
create index on admin_actions (created_at);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all user-owned tables
alter table users enable row level security;
alter table wallets enable row level security;
alter table transactions enable row level security;
alter table recharge_orders enable row level security;
alter table withdraw_orders enable row level security;
alter table bank_accounts enable row level security;
alter table upi_accounts enable row level security;
alter table usdt_addresses enable row level security;
alter table bets enable row level security;
alter table commission_records enable row level security;
alter table vip_records enable row level security;
alter table strong_boxes enable row level security;
alter table notification_preferences enable row level security;
alter table kyc_appeals enable row level security;

-- Users: can read own, admins can read all
create policy users_self on users for select using (auth.uid() = id);
create policy users_admin on users for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active)
);

-- Wallets: own only
create policy wallets_self on wallets for select using (auth.uid() = user_id);
create policy wallets_admin on wallets for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active)
);

-- Transactions: own only
create policy transactions_self on transactions for select using (auth.uid() = user_id);
create policy transactions_admin on transactions for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active)
);

-- Recharge Orders: own + admin finance
create policy recharge_self on recharge_orders for select using (auth.uid() = user_id);
create policy recharge_insert_self on recharge_orders for insert with check (auth.uid() = user_id);
create policy recharge_admin on recharge_orders for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active and role in ('super','finance'))
);

-- Withdraw Orders: own + admin finance
create policy withdraw_self on withdraw_orders for select using (auth.uid() = user_id);
create policy withdraw_insert_self on withdraw_orders for insert with check (auth.uid() = user_id);
create policy withdraw_admin on withdraw_orders for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active and role in ('super','finance'))
);

-- Bank/UPI/USDT accounts: own only
create policy bank_self on bank_accounts for all using (auth.uid() = user_id);
create policy upi_self on upi_accounts for all using (auth.uid() = user_id);
create policy usdt_self on usdt_addresses for all using (auth.uid() = user_id);

-- Bets: own only
create policy bets_self on bets for select using (auth.uid() = user_id);
create policy bets_insert_self on bets for insert with check (auth.uid() = user_id);
create policy bets_admin on bets for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active)
);

-- Commission: own only
create policy commission_self on commission_records for select using (auth.uid() = user_id);
create policy commission_admin on commission_records for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active)
);

-- VIP Records: own only
create policy vip_self on vip_records for select using (auth.uid() = user_id);

-- Strong Box: own only
create policy strongbox_self on strong_boxes for all using (auth.uid() = user_id);

-- Notification Preferences: own only
create policy notif_pref_self on notification_preferences for all using (auth.uid() = user_id);

-- KYC Appeals: own + admin
create policy kyc_self on kyc_appeals for select using (auth.uid() = user_id);
create policy kyc_insert_self on kyc_appeals for insert with check (auth.uid() = user_id);
create policy kyc_admin on kyc_appeals for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active)
);

-- Announcements: public read (active, in date range)
create policy announcements_public on announcements for select using (
  is_active and (start_at <= now()) and (end_at is null or end_at > now())
  and (target = 'all' or target = 'vip' or target = 'new')
);
create policy announcements_admin on announcements for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active)
);

-- Admin Users: admin only
create policy admin_self on admin_users for select using (auth.uid() = id);
create policy admin_super on admin_users for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active and role = 'super')
);

-- Payment Channels: admin only
create policy payment_channels_admin on payment_channels for all using (
  exists (select 1 from admin_users where id = auth.uid() and is_active)
);

-- ============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger users_updated_at before update on users for each row execute function update_updated_at();
create trigger wallets_updated_at before update on wallets for each row execute function update_updated_at();
create trigger recharge_orders_updated_at before update on recharge_orders for each row execute function update_updated_at();
create trigger withdraw_orders_updated_at before update on withdraw_orders for each row execute function update_updated_at();
create trigger bank_accounts_updated_at before update on bank_accounts for each row execute function update_updated_at();
create trigger upi_accounts_updated_at before update on upi_accounts for each row execute function update_updated_at();
create trigger usdt_addresses_updated_at before update on usdt_addresses for each row execute function update_updated_at();
create trigger games_updated_at before update on games for each row execute function update_updated_at();
create trigger game_issues_updated_at before update on game_issues for each row execute function update_updated_at();
create trigger promotions_updated_at before update on promotions for each row execute function update_updated_at();
create trigger vip_levels_updated_at before update on vip_levels for each row execute function update_updated_at();
create trigger strong_boxes_updated_at before update on strong_boxes for each row execute function update_updated_at();
create trigger announcements_updated_at before update on announcements for each row execute function update_updated_at();
create trigger admin_users_updated_at before update on admin_users for each row execute function update_updated_at();
create trigger kyc_appeals_updated_at before update on kyc_appeals for each row execute function update_updated_at();
create trigger payment_channels_updated_at before update on payment_channels for each row execute function update_updated_at();
create trigger notification_preferences_updated_at before update on notification_preferences for each row execute function update_updated_at();

-- Wallet balance update trigger (called from application after transaction commit)
create or replace function adjust_wallet_balance(
  p_user_id uuid, p_amount bigint, p_currency varchar
) returns void language plpgsql as $$
begin
  case p_currency
    when 'INR' then
      update wallets set inr_balance = inr_balance + p_amount, updated_at = now() where user_id = p_user_id;
    when 'USDT' then
      update wallets set usdt_balance = usdt_balance + p_amount, updated_at = now() where user_id = p_user_id;
    when 'ARB' then
      update wallets set arb_balance = arb_balance + p_amount, updated_at = now() where user_id = p_user_id;
  end case;
end $$;

-- Frozen balance helper
create or replace function freeze_wallet_balance(
  p_user_id uuid, p_amount bigint, p_currency varchar
) returns void language plpgsql as $$
begin
  case p_currency
    when 'INR' then
      update wallets set inr_balance = inr_balance - p_amount, frozen_inr = frozen_inr + p_amount, updated_at = now() where user_id = p_user_id;
    when 'USDT' then
      update wallets set usdt_balance = usdt_balance - p_amount, frozen_usdt = frozen_usdt + p_amount, updated_at = now() where user_id = p_user_id;
    when 'ARB' then
      update wallets set arb_balance = arb_balance - p_amount, frozen_arb = frozen_arb + p_amount, updated_at = now() where user_id = p_user_id;
  end case;
end $$;

create or replace function unfreeze_wallet_balance(
  p_user_id uuid, p_amount bigint, p_currency varchar
) returns void language plpgsql as $$
begin
  case p_currency
    when 'INR' then
      update wallets set frozen_inr = frozen_inr - p_amount, inr_balance = inr_balance + p_amount, updated_at = now() where user_id = p_user_id;
    when 'USDT' then
      update wallets set frozen_usdt = frozen_usdt - p_amount, usdt_balance = usdt_balance + p_amount, updated_at = now() where user_id = p_user_id;
    when 'ARB' then
      update wallets set frozen_arb = frozen_arb - p_amount, arb_balance = arb_balance + p_amount, updated_at = now() where user_id = p_user_id;
  end case;
end $$;

-- ============================================================================
-- INITIAL DATA
-- ============================================================================

-- Default VIP Levels
insert into vip_levels (level, name, min_exp, max_exp, daily_rebate_rate, weekly_rebate_rate, monthly_rebate_rate, privileges) values
(0, 'No VIP', 0, 999, 0, 0, 0, '{}'),
(1, 'Bronze', 1000, 4999, 0.001, 0.005, 0.01, '{"withdraw_limit": 50000, "deposit_bonus": 0.01}'),
(2, 'Silver', 5000, 19999, 0.002, 0.01, 0.02, '{"withdraw_limit": 200000, "deposit_bonus": 0.02, "priority_support": true}'),
(3, 'Gold', 20000, 49999, 0.003, 0.015, 0.03, '{"withdraw_limit": 500000, "deposit_bonus": 0.03, "priority_support": true, "exclusive_games": true}'),
(4, 'Platinum', 50000, 99999, 0.005, 0.02, 0.05, '{"withdraw_limit": 1000000, "deposit_bonus": 0.05, "priority_support": true, "exclusive_games": true, "personal_manager": true}'),
(5, 'Diamond', 100000, null, 0.01, 0.03, 0.08, '{"withdraw_limit": 5000000, "deposit_bonus": 0.08, "priority_support": true, "exclusive_games": true, "personal_manager": true, "custom_rebate": true}')
on conflict (level) do nothing;

-- Default Games
insert into games (code, name, type, status, config, min_bet, max_bet, draw_interval_seconds, sort_order) values
('wingo', 'WinGo', 'lottery', 'active', '{"betTypes":[{"id":"single","name":"Single Number","min":0,"max":9,"payout":9},{"id":"double","name":"Double","min":0,"max":9,"payout":80},{"id":"triple","name":"Triple","min":0,"max":9,"payout":800}],"drawTime":300}', 100, 1000000, 300, 1),
('k3', 'K3', 'lottery', 'active', '{"betTypes":[{"id":"sum","name":"Sum","min":3,"max":18},{"id":"triple","name":"Triple","payout":180},{"id":"double","name":"Double","payout":80},{"id":"single","name":"Single","payout":9}],"drawTime":180}', 100, 1000000, 180, 2),
('d5', '5D', 'lottery', 'active', '{"betTypes":[{"id":"straight","name":"Straight","payout":90000},{"id":"box","name":"Box","payout":1500}],"drawTime":300}', 100, 1000000, 300, 3),
('trxwingo', 'TrxWinGo', 'instant', 'active', '{"betTypes":[{"id":"single","name":"Single","payout":9},{"id":"double","name":"Double","payout":80}],"drawTime":60}', 100, 500000, 60, 4),
('videowingo', 'VideoWinGo', 'lottery', 'maintenance', '{}', 100, 1000000, 300, 5),
('motorace', 'MotoRace', 'racing', 'maintenance', '{}', 100, 500000, 120, 6),
('bingo18', 'Bingo18', 'lottery', 'maintenance', '{}', 100, 1000000, 300, 7),
('4d', '4D', 'lottery', 'active', '{"betTypes":[{"id":"straight","name":"Straight","payout":9000},{"id":"box","name":"Box","payout":375}],"drawTime":300}', 100, 1000000, 300, 8),
('5d', '5D Classic', 'lottery', 'active', '{"betTypes":[{"id":"straight","name":"Straight","payout":90000},{"id":"box","name":"Box","payout":1500}],"drawTime":300}', 100, 1000000, 300, 9),
('changlong', 'ChangLong', 'lottery', 'maintenance', '{}', 100, 1000000, 600, 10)
on conflict (code) do nothing;

-- Default Admin (change password in production!)
insert into admin_users (username, password_hash, role, permissions) values
('superadmin', crypt('CHANGE_ME_STRONG_PASSWORD', gen_salt('bf')), 'super', '["*"]')
on conflict (username) do nothing;

-- Default Payment Channels (configure with real credentials)
insert into payment_channels (type, provider, name, config, status, limits, priority, supported_currencies) values
('upi', 'razorpay', 'Razorpay UPI', '{"key_id": "", "key_secret": "", "webhook_secret": ""}', true, '{"min": 100, "max": 200000, "daily": 1000000}', 1, '{"INR"}'),
('bank', 'razorpay', 'Razorpay Bank Transfer', '{"key_id": "", "key_secret": "", "webhook_secret": ""}', true, '{"min": 500, "max": 500000, "daily": 2000000}', 2, '{"INR"}'),
('card', 'stripe', 'Stripe Cards (Intl)', '{"secret_key": "", "webhook_secret": "", "publishable_key": ""}', true, '{"min": 100, "max": 1000000, "daily": 5000000}', 3, '{"INR", "USD"}'),
('usdt', 'blockbee', 'BlockBee USDT (TRC20)', '{"api_key": "", "callback_secret": "", "network": "TRC20"}', true, '{"min": 10, "max": 100000, "daily": 500000}', 4, '{"USDT"}'),
('usdt', 'blockbee', 'BlockBee USDT (ERC20)', '{"api_key": "", "callback_secret": "", "network": "ERC20"}', true, '{"min": 50, "max": 50000, "daily": 200000}', 5, '{"USDT"}'),
('c2c', 'manual', 'C2C P2P (Manual)', '{}', true, '{"min": 100, "max": 100000, "daily": 500000}', 6, '{"INR"}')
on conflict do nothing;

-- Default Promotions
insert into promotions (type, name, config, status) values
('commission', 'Referral Commission', '{"levels":[{"level":1,"rate":0.005},{"level":2,"rate":0.002},{"level":3,"rate":0.001}],"min_bet": 100}', true),
('signin', 'Daily Sign-In', '{"rewards":[{"day":1,"amount":100},{"day":2,"amount":100},{"day":3,"amount":200},{"day":4,"amount":200},{"day":5,"amount":300},{"day":6,"amount":300},{"day":7,"amount":500}],"streak_bonus": 1000}', true),
('first_recharge', 'First Recharge Bonus', '{"min_amount": 500, "bonus_rate": 0.1, "max_bonus": 5000}', true),
('vip_rebate', 'VIP Rebate', '{}', true),
('strongbox', 'Strong Box Savings', '{"products":[{"name":"7 Days","days":7,"rate":0.005},{"name":"30 Days","days":30,"rate":0.01},{"name":"90 Days","days":90,"rate":0.015}]}', true)
on conflict do nothing;