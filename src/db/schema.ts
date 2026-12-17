/* VeerGame Clone — Drizzle Schema (SQLite for Cloudflare D1) */
/* Fixed for SQLite compatibility: no enums, no mode: 'json', proper FKs */

import {
  sqliteTable,
  AnySQLiteColumn,
  text,
  integer,
  real,
  index,
  uniqueIndex,
  check,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ============================================================================
// ENUM VALUES (as constants for check constraints)
// ============================================================================

const USER_STATUSES = ['active', 'banned', 'pending_kyc', 'frozen'] as const;
const KYC_STATUSES = ['none', 'pending', 'verified', 'rejected'] as const;
const TRANSACTION_TYPES = [
  'recharge', 'withdraw', 'bet', 'win', 'commission', 'rebate', 'interest',
  'bonus', 'gift', 'refund', 'fee', 'adjustment'
] as const;
const TRANSACTION_STATUSES = ['pending', 'success', 'failed', 'cancelled', 'expired'] as const;
const RECHARGE_METHODS = ['upi', 'bank', 'usdt', 'c2c', 'card', 'wallet'] as const;
const WITHDRAW_METHODS = ['bank', 'upi', 'usdt', 'c2c'] as const;
const RECHARGE_ORDER_STATUSES = ['pending', 'paid', 'confirmed', 'failed', 'cancelled', 'expired'] as const;
const WITHDRAW_ORDER_STATUSES = [
  'pending', 'pending_review', 'approved', 'rejected', 'processing', 'completed', 'failed', 'cancelled'
] as const;
const GAME_STATUSES = ['active', 'maintenance', 'disabled'] as const;
const BET_STATUSES = ['pending', 'won', 'lost', 'cancelled', 'refunded'] as const;
const GAME_ISSUE_STATUSES = ['open', 'closed', 'drawing', 'settled', 'cancelled'] as const;
const PROMOTION_TYPES = [
  'commission', 'rebate', 'signin', 'first_recharge', 'invitation', 'turntable',
  'jackpot', 'coupon', 'gift', 'vip_rebate', 'strongbox'
] as const;
const STRONGBOX_STATUSES = ['active', 'matured', 'withdrawn', 'cancelled'] as const;
const ANNOUNCEMENT_TYPES = ['banner', 'notification', 'force_popup'] as const;
const ADMIN_ROLES = ['super', 'finance', 'support', 'gameops'] as const;
const PAYMENT_CHANNEL_TYPES = ['upi', 'bank', 'usdt', 'c2c', 'card'] as const;
const KYC_APPEAL_TYPES = ['recharge', 'withdraw'] as const;
const KYC_APPEAL_STATUSES = ['pending', 'approved', 'rejected'] as const;

// Helper to create check constraint for enum-like columns
function enumCheck(column: AnySQLiteColumn, values: readonly string[], name: string) {
  return check(name, sql`${column} IN (${values.map(v => `'${v}'`).join(',')})`);
}

function now() {
  return sql`(unixepoch())`;
}

// ============================================================================
// CORE TABLES
// ============================================================================

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  phone: text('phone').notNull().unique(),
  email: text('email').unique(),
  passwordHash: text('password_hash').notNull(),
  google2faSecret: text('google_2fa_secret'),
  google2faEnabled: integer('google_2fa_enabled', { mode: 'boolean' }).notNull().default(false),
  inviteCode: text('invite_code', { length: 12 }).notNull().unique(),
  parentId: text('parent_id').references((): AnySQLiteColumn => users.id, { onDelete: 'set null' }),
  vipLevel: integer('vip_level').notNull().default(0),
  vipExp: integer('vip_exp').notNull().default(0),
  status: text('status').notNull().default('active'),
  kycStatus: text('kyc_status').notNull().default('none'),
  kycVerifiedAt: integer('kyc_verified_at', { mode: 'timestamp' }),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp' }),
  lastLoginIp: text('last_login_ip'),
  referralCommissionRate: real('referral_commission_rate').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  parentIdx: index('users_parent_idx').on(table.parentId),
  inviteCodeIdx: uniqueIndex('users_invite_code_idx').on(table.inviteCode),
  statusIdx: index('users_status_idx').on(table.status),
  createdAtIdx: index('users_created_at_idx').on(table.createdAt),
  statusCheck: enumCheck(table.status, USER_STATUSES, 'users_status_check'),
  kycCheck: enumCheck(table.kycStatus, KYC_STATUSES, 'users_kyc_check'),
}));

export const wallets = sqliteTable('wallets', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  inrBalance: integer('inr_balance').notNull().default(0),
  usdtBalance: integer('usdt_balance').notNull().default(0),
  arbBalance: integer('arb_balance').notNull().default(0),
  frozenInr: integer('frozen_inr').notNull().default(0),
  frozenUsdt: integer('frozen_usdt').notNull().default(0),
  frozenArb: integer('frozen_arb').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
});

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  status: text('status').notNull().default('pending'),
  amount: integer('amount').notNull(),
  currency: text('currency', { length: 10 }).notNull(),
  balanceAfter: integer('balance_after').notNull(),
  referenceId: text('reference_id'),
  referenceType: text('reference_type', { length: 30 }),
  method: text('method', { length: 30 }),
  utr: text('utr', { length: 50 }),
  remark: text('remark'),
  metadata: text('metadata').notNull().default('{}'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
}, (table) => ({
  userCreatedIdx: index('transactions_user_created_idx').on(table.userId, table.createdAt),
  userTypeStatusIdx: index('transactions_user_type_status_idx').on(table.userId, table.type, table.status),
  referenceIdx: index('transactions_reference_idx').on(table.referenceId, table.referenceType),
  pendingIdx: index('transactions_pending_idx').on(table.status).where(sql`${table.status} IN ('pending', 'failed')`),
  recentIdx: index('transactions_recent_idx').on(table.createdAt).where(sql`${table.createdAt} > (unixepoch() - 2592000)`),
  typeCheck: enumCheck(table.type, TRANSACTION_TYPES, 'transactions_type_check'),
  statusCheck: enumCheck(table.status, TRANSACTION_STATUSES, 'transactions_status_check'),
}));

export const rechargeOrders = sqliteTable('recharge_orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: integer('amount').notNull(),
  currency: text('currency', { length: 10 }).notNull().default('INR'),
  method: text('method').notNull(),
  status: text('status').notNull().default('pending'),
  paymentDetails: text('payment_details').notNull().default('{}'),
  referenceId: text('reference_id', { length: 64 }).notNull().unique(),
  utr: text('utr', { length: 50 }),
  qrCodeUrl: text('qr_code_url'),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  callbackUrl: text('callback_url'),
  confirmedAt: integer('confirmed_at', { mode: 'timestamp' }),
  confirmedBy: text('confirmed_by').references(() => users.id, { onDelete: 'set null' }),
  adminNote: text('admin_note'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userCreatedIdx: index('recharge_orders_user_created_idx').on(table.userId, table.createdAt),
  statusIdx: index('recharge_orders_status_idx').on(table.status).where(sql`${table.status} IN ('pending', 'paid')`),
  referenceIdx: uniqueIndex('recharge_orders_reference_idx').on(table.referenceId),
  utrIdx: index('recharge_orders_utr_idx').on(table.utr).where(sql`${table.utr} IS NOT NULL`),
  methodCheck: enumCheck(table.method, RECHARGE_METHODS, 'recharge_orders_method_check'),
  statusCheck: enumCheck(table.status, RECHARGE_ORDER_STATUSES, 'recharge_orders_status_check'),
}));

export const withdrawOrders = sqliteTable('withdraw_orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: integer('amount').notNull(),
  currency: text('currency', { length: 10 }).notNull(),
  method: text('method').notNull(),
  status: text('status').notNull().default('pending'),
  accountDetails: text('account_details').notNull().default('{}'),
  fee: integer('fee').notNull().default(0),
  actualAmount: integer('actual_amount').notNull(),
  utr: text('utr', { length: 50 }),
  txHash: text('tx_hash', { length: 100 }),
  reviewedBy: text('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
  reviewedAt: integer('reviewed_at', { mode: 'timestamp' }),
  adminNote: text('admin_note'),
  processedAt: integer('processed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userCreatedIdx: index('withdraw_orders_user_created_idx').on(table.userId, table.createdAt),
  statusIdx: index('withdraw_orders_status_idx').on(table.status).where(sql`${table.status} IN ('pending', 'pending_review', 'approved')`),
  currencyMethodIdx: index('withdraw_orders_currency_method_idx').on(table.currency, table.method),
  amountPositive: check('withdraw_amount_positive', sql`${table.amount} > 0`),
  actualLeAmount: check('withdraw_actual_le_amount', sql`${table.actualAmount} <= ${table.amount}`),
  methodCheck: enumCheck(table.method, WITHDRAW_METHODS, 'withdraw_orders_method_check'),
  statusCheck: enumCheck(table.status, WITHDRAW_ORDER_STATUSES, 'withdraw_orders_status_check'),
}));

export const bankAccounts = sqliteTable('bank_accounts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  bankName: text('bank_name', { length: 100 }).notNull(),
  accountNumber: text('account_number', { length: 30 }).notNull(),
  ifsc: text('ifsc', { length: 15 }).notNull(),
  accountHolder: text('account_holder', { length: 100 }).notNull(),
  upiId: text('upi_id', { length: 100 }),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  verified: integer('verified', { mode: 'boolean' }).notNull().default(false),
  verifiedAt: integer('verified_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userDefaultIdx: index('bank_accounts_user_default_idx').on(table.userId, table.isDefault),
  userAccountUnique: uniqueIndex('bank_accounts_user_account_unique_idx').on(table.userId, table.accountNumber, table.ifsc),
}));

export const upiAccounts = sqliteTable('upi_accounts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  upiId: text('upi_id', { length: 100 }).notNull(),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  verified: integer('verified', { mode: 'boolean' }).notNull().default(false),
  verifiedAt: integer('verified_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userDefaultIdx: index('upi_accounts_user_default_idx').on(table.userId, table.isDefault),
  userUpiUnique: uniqueIndex('upi_accounts_user_upi_unique_idx').on(table.userId, table.upiId),
}));

export const usdtAddresses = sqliteTable('usdt_addresses', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  address: text('address', { length: 100 }).notNull(),
  network: text('network', { length: 20 }).notNull(),
  alias: text('alias', { length: 50 }),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  verified: integer('verified', { mode: 'boolean' }).notNull().default(false),
  verifiedAt: integer('verified_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userDefaultIdx: index('usdt_addresses_user_default_idx').on(table.userId, table.isDefault),
  userAddressNetworkUnique: uniqueIndex('usdt_addresses_user_addr_network_unique_idx').on(table.userId, table.address, table.network),
}));

// ============================================================================
// GAMES
// ============================================================================

export const games = sqliteTable('games', {
  id: text('id').primaryKey(),
  code: text('code', { length: 30 }).notNull().unique(),
  name: text('name', { length: 50 }).notNull(),
  type: text('type', { length: 20 }).notNull(),
  status: text('status').notNull().default('active'),
  config: text('config').notNull().default('{}'),
  minBet: integer('min_bet').notNull().default(100),
  maxBet: integer('max_bet').notNull().default(1000000),
  drawIntervalSeconds: integer('draw_interval_seconds').notNull().default(300),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  statusSortIdx: index('games_status_sort_idx').on(table.status, table.sortOrder),
  statusCheck: enumCheck(table.status, GAME_STATUSES, 'games_status_check'),
}));

export const gameIssues = sqliteTable('game_issues', {
  id: text('id').primaryKey(),
  gameId: text('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  issueNumber: text('issue_number', { length: 50 }).notNull(),
  status: text('status').notNull().default('open'),
  openAt: integer('open_at', { mode: 'timestamp' }).notNull(),
  closeAt: integer('close_at', { mode: 'timestamp' }).notNull(),
  drawAt: integer('draw_at', { mode: 'timestamp' }),
  result: text('result'),
  serverSeedHash: text('server_seed_hash', { length: 64 }),
  clientSeed: text('client_seed', { length: 64 }),
  nonce: integer('nonce').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  gameStatusCloseIdx: index('game_issues_game_status_close_idx').on(table.gameId, table.status, table.closeAt),
  gameIssueDescIdx: index('game_issues_game_issue_desc_idx').on(table.gameId, table.issueNumber),
  drawAtIdx: index('game_issues_draw_at_idx').on(table.drawAt).where(sql`${table.drawAt} IS NOT NULL`),
  gameIssueUnique: uniqueIndex('game_issues_game_issue_unique_idx').on(table.gameId, table.issueNumber),
  timeOrderCheck: check('issue_time_order', sql`${table.closeAt} > ${table.openAt}`),
  statusCheck: enumCheck(table.status, GAME_ISSUE_STATUSES, 'game_issues_status_check'),
}));

export const bets = sqliteTable('bets', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  gameId: text('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  issueId: text('issue_id').notNull().references(() => gameIssues.id, { onDelete: 'cascade' }),
  issueNumber: text('issue_number', { length: 50 }).notNull(),
  betContent: text('bet_content').notNull().default('{}'),
  amount: integer('amount').notNull(),
  currency: text('currency', { length: 10 }).notNull().default('INR'),
  odds: real('odds').notNull(),
  potentialWin: integer('potential_win').notNull(),
  status: text('status').notNull().default('pending'),
  result: text('result'),
  settledAt: integer('settled_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userCreatedIdx: index('bets_user_created_idx').on(table.userId, table.createdAt),
  gameIssueStatusIdx: index('bets_game_issue_status_idx').on(table.gameId, table.issueNumber, table.status),
  pendingIdx: index('bets_pending_idx').on(table.status).where(sql`${table.status} = 'pending'`),
  issueIdx: index('bets_issue_idx').on(table.issueId, table.status),
  duplicateCheck: uniqueIndex('bets_duplicate_idx').on(table.userId, table.gameId, table.issueNumber, table.betContent),
  statusCheck: enumCheck(table.status, BET_STATUSES, 'bets_status_check'),
}));

// ============================================================================
// PROMOTIONS & VIP
// ============================================================================

export const promotions = sqliteTable('promotions', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  name: text('name', { length: 100 }).notNull(),
  config: text('config').notNull().default('{}'),
  status: integer('status', { mode: 'boolean' }).notNull().default(true),
  startAt: integer('start_at', { mode: 'timestamp' }),
  endAt: integer('end_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  typeStatusIdx: index('promotions_type_status_idx').on(table.type, table.status),
  typeCheck: enumCheck(table.type, PROMOTION_TYPES, 'promotions_type_check'),
}));

export const commissionRecords = sqliteTable('commission_records', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  fromUserId: text('from_user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  level: integer('level').notNull(),
  amount: integer('amount').notNull(),
  currency: text('currency', { length: 10 }).notNull().default('INR'),
  betId: text('bet_id').references(() => bets.id, { onDelete: 'set null' }),
  commissionRate: real('commission_rate').notNull(),
  status: text('status').notNull().default('success'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userCreatedIdx: index('commission_records_user_created_idx').on(table.userId, table.createdAt),
  fromUserCreatedIdx: index('commission_records_from_user_created_idx').on(table.fromUserId, table.createdAt),
  betIdx: index('commission_records_bet_idx').on(table.betId),
  statusCheck: enumCheck(table.status, TRANSACTION_STATUSES, 'commission_records_status_check'),
}));

export const vipLevels = sqliteTable('vip_levels', {
  level: integer('level').primaryKey(),
  name: text('name', { length: 30 }).notNull(),
  minExp: integer('min_exp').notNull(),
  maxExp: integer('max_exp'),
  dailyRebateRate: real('daily_rebate_rate').notNull().default(0),
  weeklyRebateRate: real('weekly_rebate_rate').notNull().default(0),
  monthlyRebateRate: real('monthly_rebate_rate').notNull().default(0),
  privileges: text('privileges').notNull().default('{}'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
});

export const vipRecords = sqliteTable('vip_records', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  level: integer('level').notNull().references(() => vipLevels.level),
  expGained: integer('exp_gained').notNull().default(0),
  dailyRebate: integer('daily_rebate').notNull().default(0),
  weeklyRebate: integer('weekly_rebate').notNull().default(0),
  monthlyRebate: integer('monthly_rebate').notNull().default(0),
  recordDate: integer('record_date', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userDateUnique: uniqueIndex('vip_records_user_date_unique_idx').on(table.userId, table.recordDate),
  userDateDescIdx: index('vip_records_user_date_desc_idx').on(table.userId, table.recordDate),
}));

export const strongBoxes = sqliteTable('strong_boxes', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  principal: integer('principal').notNull(),
  interestRate: real('interest_rate').notNull(),
  status: text('status').notNull().default('active'),
  startAt: integer('start_at', { mode: 'timestamp' }).notNull().default(now()),
  matureAt: integer('mature_at', { mode: 'timestamp' }).notNull(),
  autoRenew: integer('auto_renew', { mode: 'boolean' }).notNull().default(false),
  withdrawnAt: integer('withdrawn_at', { mode: 'timestamp' }),
  totalInterestPaid: integer('total_interest_paid').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  userStatusIdx: index('strong_boxes_user_status_idx').on(table.userId, table.status),
  matureIdx: index('strong_boxes_mature_idx').on(table.matureAt).where(sql`${table.status} = 'active'`),
  statusCheck: enumCheck(table.status, STRONGBOX_STATUSES, 'strong_boxes_status_check'),
}));

// ============================================================================
// SYSTEM
// ============================================================================

export const announcements = sqliteTable('announcements', {
  id: text('id').primaryKey(),
  title: text('title', { length: 200 }).notNull(),
  content: text('content').notNull(),
  type: text('type').notNull(),
  target: text('target', { length: 20 }).notNull().default('all'),
  linkUrl: text('link_url'),
  imageUrl: text('image_url'),
  startAt: integer('start_at', { mode: 'timestamp' }).notNull().default(now()),
  endAt: integer('end_at', { mode: 'timestamp' }),
  priority: integer('priority').notNull().default(0),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdBy: text('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  targetActiveIdx: index('announcements_target_active_idx').on(table.target, table.isActive, table.startAt, table.endAt),
  typeActiveIdx: index('announcements_type_active_idx').on(table.type, table.isActive),
  typeCheck: enumCheck(table.type, ANNOUNCEMENT_TYPES, 'announcements_type_check'),
}));

export const adminUsers = sqliteTable('admin_users', {
  id: text('id').primaryKey(),
  username: text('username', { length: 50 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('support'),
  permissions: text('permissions').notNull().default('[]'),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp' }),
  lastLoginIp: text('last_login_ip'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  roleCheck: enumCheck(table.role, ADMIN_ROLES, 'admin_users_role_check'),
}));

export const kycAppeals = sqliteTable('kyc_appeals', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  orderId: text('order_id').notNull(),
  evidenceImages: text('evidence_images').notNull().default('[]'),
  status: text('status').notNull().default('pending'),
  adminNote: text('admin_note'),
  reviewedBy: text('reviewed_by').references(() => adminUsers.id, { onDelete: 'set null' }),
  reviewedAt: integer('reviewed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  statusCreatedIdx: index('kyc_appeals_status_created_idx').on(table.status, table.createdAt),
  userCreatedIdx: index('kyc_appeals_user_created_idx').on(table.userId, table.createdAt),
  typeCheck: enumCheck(table.type, KYC_APPEAL_TYPES, 'kyc_appeals_type_check'),
  statusCheck: enumCheck(table.status, KYC_APPEAL_STATUSES, 'kyc_appeals_status_check'),
}));

export const paymentChannels = sqliteTable('payment_channels', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  provider: text('provider', { length: 50 }).notNull(),
  name: text('name', { length: 100 }).notNull(),
  config: text('config').notNull().default('{}'),
  status: integer('status', { mode: 'boolean' }).notNull().default(true),
  limits: text('limits').notNull().default('{}'),
  priority: integer('priority').notNull().default(0),
  supportedCurrencies: text('supported_currencies').notNull().default('["INR"]'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  typeStatusIdx: index('payment_channels_type_status_idx').on(table.type, table.status),
  typeCheck: enumCheck(table.type, PAYMENT_CHANNEL_TYPES, 'payment_channels_type_check'),
}));

export const notificationPreferences = sqliteTable('notification_preferences', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  pushEnabled: integer('push_enabled', { mode: 'boolean' }).notNull().default(true),
  emailEnabled: integer('email_enabled', { mode: 'boolean' }).notNull().default(true),
  smsEnabled: integer('sms_enabled', { mode: 'boolean' }).notNull().default(true),
  promoPush: integer('promo_push', { mode: 'boolean' }).notNull().default(true),
  promoEmail: integer('promo_email', { mode: 'boolean' }).notNull().default(false),
  promoSms: integer('promo_sms', { mode: 'boolean' }).notNull().default(false),
  transactionPush: integer('transaction_push', { mode: 'boolean' }).notNull().default(true),
  transactionEmail: integer('transaction_email', { mode: 'boolean' }).notNull().default(true),
  transactionSms: integer('transaction_sms', { mode: 'boolean' }).notNull().default(false),
  securityPush: integer('security_push', { mode: 'boolean' }).notNull().default(true),
  securityEmail: integer('security_email', { mode: 'boolean' }).notNull().default(true),
  securitySms: integer('security_sms', { mode: 'boolean' }).notNull().default(true),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(now()),
});

export const adminActions = sqliteTable('admin_actions', {
  id: text('id').primaryKey(),
  adminId: text('admin_id').notNull().references(() => adminUsers.id, { onDelete: 'cascade' }),
  action: text('action', { length: 50 }).notNull(),
  targetType: text('target_type', { length: 30 }).notNull(),
  targetId: text('target_id').notNull(),
  before: text('before'),
  after: text('after'),
  ip: text('ip'),
  userAgent: text('user_agent'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(now()),
}, (table) => ({
  adminCreatedIdx: index('admin_actions_admin_created_idx').on(table.adminId, table.createdAt),
  targetIdx: index('admin_actions_target_idx').on(table.targetType, table.targetId),
  createdIdx: index('admin_actions_created_idx').on(table.createdAt),
}));

// ============================================================================
// EXPORTS
// ============================================================================

export const schema = {
  users,
  wallets,
  transactions,
  rechargeOrders,
  withdrawOrders,
  bankAccounts,
  upiAccounts,
  usdtAddresses,
  games,
  gameIssues,
  bets,
  promotions,
  commissionRecords,
  vipLevels,
  vipRecords,
  strongBoxes,
  announcements,
  adminUsers,
  kycAppeals,
  paymentChannels,
  notificationPreferences,
  adminActions,
};

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Wallet = typeof wallets.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type RechargeOrder = typeof rechargeOrders.$inferSelect;
export type WithdrawOrder = typeof withdrawOrders.$inferSelect;
export type BankAccount = typeof bankAccounts.$inferSelect;
export type UpiAccount = typeof upiAccounts.$inferSelect;
export type UsdtAddress = typeof usdtAddresses.$inferSelect;
export type Game = typeof games.$inferSelect;
export type GameIssue = typeof gameIssues.$inferSelect;
export type Bet = typeof bets.$inferSelect;
export type Promotion = typeof promotions.$inferSelect;
export type CommissionRecord = typeof commissionRecords.$inferSelect;
export type VipLevel = typeof vipLevels.$inferSelect;
export type VipRecord = typeof vipRecords.$inferSelect;
export type StrongBox = typeof strongBoxes.$inferSelect;
export type Announcement = typeof announcements.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;
export type KycAppeal = typeof kycAppeals.$inferSelect;
export type PaymentChannel = typeof paymentChannels.$inferSelect;
export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type AdminAction = typeof adminActions.$inferSelect;