/* VeerGame Clone — Drizzle Schema (SQLite for Cloudflare D1) */
/* Generated from replica/schema.sql */

import {
  sqliteTable,
  AnySQLiteColumn,
  text,
  integer,
  real,
  blob,
  index,
  uniqueIndex,
  primaryKey,
  check,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ============================================================================
// ENUMS (as check constraints)
// ============================================================================

const userStatus = ['active', 'banned', 'pending_kyc', 'frozen'] as const;
const kycStatus = ['none', 'pending', 'verified', 'rejected'] as const;
const transactionType = [
  'recharge', 'withdraw', 'bet', 'win', 'commission', 'rebate', 'interest',
  'bonus', 'gift', 'refund', 'fee', 'adjustment'
] as const;
const transactionStatus = ['pending', 'success', 'failed', 'cancelled', 'expired'] as const;
const rechargeMethod = ['upi', 'bank', 'usdt', 'c2c', 'card', 'wallet'] as const;
const withdrawMethod = ['bank', 'upi', 'usdt', 'c2c'] as const;
const rechargeOrderStatus = ['pending', 'paid', 'confirmed', 'failed', 'cancelled', 'expired'] as const;
const withdrawOrderStatus = [
  'pending', 'pending_review', 'approved', 'rejected', 'processing', 'completed', 'failed', 'cancelled'
] as const;
const gameStatus = ['active', 'maintenance', 'disabled'] as const;
const betStatus = ['pending', 'won', 'lost', 'cancelled', 'refunded'] as const;
const gameIssueStatus = ['open', 'closed', 'drawing', 'settled', 'cancelled'] as const;
const promotionType = [
  'commission', 'rebate', 'signin', 'first_recharge', 'invitation', 'turntable',
  'jackpot', 'coupon', 'gift', 'vip_rebate', 'strongbox'
] as const;
const strongboxStatus = ['active', 'matured', 'withdrawn', 'cancelled'] as const;
const announcementType = ['banner', 'notification', 'force_popup'] as const;
const adminRole = ['super', 'finance', 'support', 'gameops'] as const;
const paymentChannelType = ['upi', 'bank', 'usdt', 'c2c', 'card'] as const;
const kycAppealType = ['recharge', 'withdraw'] as const;
const kycAppealStatus = ['pending', 'approved', 'rejected'] as const;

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
  status: text('status', { enum: userStatus }).notNull().default('active'),
  kycStatus: text('kyc_status', { enum: kycStatus }).notNull().default('none'),
  kycVerifiedAt: integer('kyc_verified_at', { mode: 'timestamp' }),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp' }),
  lastLoginIp: text('last_login_ip'),
  referralCommissionRate: real('referral_commission_rate').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  parentIdx: index('users_parent_idx').on(table.parentId),
  inviteCodeIdx: uniqueIndex('users_invite_code_idx').on(table.inviteCode),
  statusIdx: index('users_status_idx').on(table.status),
  createdAtIdx: index('users_created_at_idx').on(table.createdAt),
}));

export const wallets = sqliteTable('wallets', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  inrBalance: integer('inr_balance').notNull().default(0),
  usdtBalance: integer('usdt_balance').notNull().default(0),
  arbBalance: integer('arb_balance').notNull().default(0),
  frozenInr: integer('frozen_inr').notNull().default(0),
  frozenUsdt: integer('frozen_usdt').notNull().default(0),
  frozenArb: integer('frozen_arb').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type', { enum: transactionType }).notNull(),
  status: text('status', { enum: transactionStatus }).notNull().default('pending'),
  amount: integer('amount').notNull(), // positive for credit, negative for debit
  currency: text('currency', { length: 10 }).notNull(),
  balanceAfter: integer('balance_after').notNull(),
  referenceId: text('reference_id'),
  referenceType: text('reference_type', { length: 30 }),
  method: text('method', { length: 30 }),
  utr: text('utr', { length: 50 }),
  remark: text('remark'),
  metadata: text('metadata', { mode: 'json' }).notNull().default('{}'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
}, (table) => ({
  userCreatedIdx: index('transactions_user_created_idx').on(table.userId, table.createdAt),
  userTypeStatusIdx: index('transactions_user_type_status_idx').on(table.userId, table.type, table.status),
  referenceIdx: index('transactions_reference_idx').on(table.referenceId, table.referenceType),
  pendingIdx: index('transactions_pending_idx').on(table.status).where(sql`${table.status} IN ('pending', 'failed')`),
  recentIdx: index('transactions_recent_idx').on(table.createdAt).where(sql`${table.createdAt} > (unixepoch() - 2592000)`),
}));

export const rechargeOrders = sqliteTable('recharge_orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: integer('amount').notNull(),
  currency: text('currency', { length: 10 }).notNull().default('INR'),
  method: text('method', { enum: rechargeMethod }).notNull(),
  status: text('status', { enum: rechargeOrderStatus }).notNull().default('pending'),
  paymentDetails: text('payment_details', { mode: 'json' }).notNull().default('{}'),
  referenceId: text('reference_id', { length: 64 }).notNull().unique(),
  utr: text('utr', { length: 50 }),
  qrCodeUrl: text('qr_code_url'),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  callbackUrl: text('callback_url'),
  confirmedAt: integer('confirmed_at', { mode: 'timestamp' }),
  confirmedBy: text('confirmed_by').references(() => users.id, { onDelete: 'set null' }),
  adminNote: text('admin_note'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userCreatedIdx: index('recharge_orders_user_created_idx').on(table.userId, table.createdAt),
  statusIdx: index('recharge_orders_status_idx').on(table.status).where(sql`${table.status} IN ('pending', 'paid')`),
  referenceIdx: uniqueIndex('recharge_orders_reference_idx').on(table.referenceId),
  utrIdx: index('recharge_orders_utr_idx').on(table.utr).where(sql`${table.utr} IS NOT NULL`),
}));

export const withdrawOrders = sqliteTable('withdraw_orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: integer('amount').notNull(),
  currency: text('currency', { length: 10 }).notNull(),
  method: text('method', { enum: withdrawMethod }).notNull(),
  status: text('status', { enum: withdrawOrderStatus }).notNull().default('pending'),
  accountDetails: text('account_details', { mode: 'json' }).notNull(),
  fee: integer('fee').notNull().default(0),
  actualAmount: integer('actual_amount').notNull(),
  utr: text('utr', { length: 50 }),
  txHash: text('tx_hash', { length: 100 }),
  reviewedBy: text('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
  reviewedAt: integer('reviewed_at', { mode: 'timestamp' }),
  adminNote: text('admin_note'),
  processedAt: integer('processed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userCreatedIdx: index('withdraw_orders_user_created_idx').on(table.userId, table.createdAt),
  statusIdx: index('withdraw_orders_status_idx').on(table.status).where(sql`${table.status} IN ('pending', 'pending_review', 'approved')`),
  currencyMethodIdx: index('withdraw_orders_currency_method_idx').on(table.currency, table.method),
  amountPositive: check('withdraw_amount_positive', sql`${table.amount} > 0`),
  actualLeAmount: check('withdraw_actual_le_amount', sql`${table.actualAmount} <= ${table.amount}`),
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
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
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
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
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
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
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
  status: text('status', { enum: gameStatus }).notNull().default('active'),
  config: text('config', { mode: 'json' }).notNull().default('{}'),
  minBet: integer('min_bet').notNull().default(100),
  maxBet: integer('max_bet').notNull().default(1000000),
  drawIntervalSeconds: integer('draw_interval_seconds').notNull().default(300),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  statusSortIdx: index('games_status_sort_idx').on(table.status, table.sortOrder),
}));

export const gameIssues = sqliteTable('game_issues', {
  id: text('id').primaryKey(),
  gameId: text('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  issueNumber: text('issue_number', { length: 50 }).notNull(),
  status: text('status', { enum: gameIssueStatus }).notNull().default('open'),
  openAt: integer('open_at', { mode: 'timestamp' }).notNull(),
  closeAt: integer('close_at', { mode: 'timestamp' }).notNull(),
  drawAt: integer('draw_at', { mode: 'timestamp' }),
  result: text('result', { mode: 'json' }),
  serverSeedHash: text('server_seed_hash', { length: 64 }),
  clientSeed: text('client_seed', { length: 64 }),
  nonce: integer('nonce').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  gameStatusCloseIdx: index('game_issues_game_status_close_idx').on(table.gameId, table.status, table.closeAt),
  gameIssueDescIdx: index('game_issues_game_issue_desc_idx').on(table.gameId, table.issueNumber),
  drawAtIdx: index('game_issues_draw_at_idx').on(table.drawAt).where(sql`${table.drawAt} IS NOT NULL`),
  gameIssueUnique: uniqueIndex('game_issues_game_issue_unique_idx').on(table.gameId, table.issueNumber),
  timeOrderCheck: check('issue_time_order', sql`${table.closeAt} > ${table.openAt}`),
}));

export const bets = sqliteTable('bets', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  gameId: text('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  issueId: text('issue_id').notNull().references(() => gameIssues.id, { onDelete: 'cascade' }),
  issueNumber: text('issue_number', { length: 50 }).notNull(),
  betContent: text('bet_content', { mode: 'json' }).notNull(),
  amount: integer('amount').notNull(),
  currency: text('currency', { length: 10 }).notNull().default('INR'),
  odds: real('odds').notNull(),
  potentialWin: integer('potential_win').notNull(),
  status: text('status', { enum: betStatus }).notNull().default('pending'),
  result: text('result', { mode: 'json' }),
  settledAt: integer('settled_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userCreatedIdx: index('bets_user_created_idx').on(table.userId, table.createdAt),
  gameIssueStatusIdx: index('bets_game_issue_status_idx').on(table.gameId, table.issueNumber, table.status),
  pendingIdx: index('bets_pending_idx').on(table.status).where(sql`${table.status} = 'pending'`),
  issueIdx: index('bets_issue_idx').on(table.issueId, table.status),
  duplicateCheck: uniqueIndex('bets_duplicate_idx').on(table.userId, table.gameId, table.issueNumber, table.betContent),
}));

// ============================================================================
// PROMOTIONS & VIP
// ============================================================================

export const promotions = sqliteTable('promotions', {
  id: text('id').primaryKey(),
  type: text('type', { enum: promotionType }).notNull(),
  name: text('name', { length: 100 }).notNull(),
  config: text('config', { mode: 'json' }).notNull().default('{}'),
  status: integer('status', { mode: 'boolean' }).notNull().default(true),
  startAt: integer('start_at', { mode: 'timestamp' }),
  endAt: integer('end_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  typeStatusIdx: index('promotions_type_status_idx').on(table.type, table.status),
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
  status: text('status', { enum: transactionStatus }).notNull().default('success'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userCreatedIdx: index('commission_records_user_created_idx').on(table.userId, table.createdAt),
  fromUserCreatedIdx: index('commission_records_from_user_created_idx').on(table.fromUserId, table.createdAt),
  betIdx: index('commission_records_bet_idx').on(table.betId),
}));

export const vipLevels = sqliteTable('vip_levels', {
  level: integer('level').primaryKey(),
  name: text('name', { length: 30 }).notNull(),
  minExp: integer('min_exp').notNull(),
  maxExp: integer('max_exp'),
  dailyRebateRate: real('daily_rebate_rate').notNull().default(0),
  weeklyRebateRate: real('weekly_rebate_rate').notNull().default(0),
  monthlyRebateRate: real('monthly_rebate_rate').notNull().default(0),
  privileges: text('privileges', { mode: 'json' }).notNull().default('{}'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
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
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userDateUnique: uniqueIndex('vip_records_user_date_unique_idx').on(table.userId, table.recordDate),
  userDateDescIdx: index('vip_records_user_date_desc_idx').on(table.userId, table.recordDate),
}));

export const strongBoxes = sqliteTable('strong_boxes', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  principal: integer('principal').notNull(),
  interestRate: real('interest_rate').notNull(),
  status: text('status', { enum: strongboxStatus }).notNull().default('active'),
  startAt: integer('start_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  matureAt: integer('mature_at', { mode: 'timestamp' }).notNull(),
  autoRenew: integer('auto_renew', { mode: 'boolean' }).notNull().default(false),
  withdrawnAt: integer('withdrawn_at', { mode: 'timestamp' }),
  totalInterestPaid: integer('total_interest_paid').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userStatusIdx: index('strong_boxes_user_status_idx').on(table.userId, table.status),
  matureIdx: index('strong_boxes_mature_idx').on(table.matureAt).where(sql`${table.status} = 'active'`),
}));

// ============================================================================
// SYSTEM
// ============================================================================

export const announcements = sqliteTable('announcements', {
  id: text('id').primaryKey(),
  title: text('title', { length: 200 }).notNull(),
  content: text('content').notNull(),
  type: text('type', { enum: announcementType }).notNull(),
  target: text('target', { length: 20 }).notNull().default('all'),
  linkUrl: text('link_url'),
  imageUrl: text('image_url'),
  startAt: integer('start_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  endAt: integer('end_at', { mode: 'timestamp' }),
  priority: integer('priority').notNull().default(0),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdBy: text('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  targetActiveIdx: index('announcements_target_active_idx').on(table.target, table.isActive, table.startAt, table.endAt),
  typeActiveIdx: index('announcements_type_active_idx').on(table.type, table.isActive),
}));

export const adminUsers = sqliteTable('admin_users', {
  id: text('id').primaryKey(),
  username: text('username', { length: 50 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: adminRole }).notNull().default('support'),
  permissions: text('permissions', { mode: 'json' }).notNull().default('[]'),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp' }),
  lastLoginIp: text('last_login_ip'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});

export const kycAppeals = sqliteTable('kyc_appeals', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type', { enum: kycAppealType }).notNull(),
  orderId: text('order_id').notNull(),
  evidenceImages: text('evidence_images', { mode: 'json' }).notNull().default('[]'),
  status: text('status', { enum: kycAppealStatus }).notNull().default('pending'),
  adminNote: text('admin_note'),
  reviewedBy: text('reviewed_by').references(() => adminUsers.id, { onDelete: 'set null' }),
  reviewedAt: integer('reviewed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  statusCreatedIdx: index('kyc_appeals_status_created_idx').on(table.status, table.createdAt),
  userCreatedIdx: index('kyc_appeals_user_created_idx').on(table.userId, table.createdAt),
}));

export const paymentChannels = sqliteTable('payment_channels', {
  id: text('id').primaryKey(),
  type: text('type', { enum: paymentChannelType }).notNull(),
  provider: text('provider', { length: 50 }).notNull(),
  name: text('name', { length: 100 }).notNull(),
  config: text('config', { mode: 'json' }).notNull().default('{}'),
  status: integer('status', { mode: 'boolean' }).notNull().default(true),
  limits: text('limits', { mode: 'json' }).notNull().default('{}'),
  priority: integer('priority').notNull().default(0),
  supportedCurrencies: text('supported_currencies', { mode: 'json' }).notNull().default('["INR"]'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  typeStatusIdx: index('payment_channels_type_status_idx').on(table.type, table.status),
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
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});

export const adminActions = sqliteTable('admin_actions', {
  id: text('id').primaryKey(),
  adminId: text('admin_id').notNull().references(() => adminUsers.id, { onDelete: 'cascade' }),
  action: text('action', { length: 50 }).notNull(),
  targetType: text('target_type', { length: 30 }).notNull(),
  targetId: text('target_id').notNull(),
  before: text('before', { mode: 'json' }),
  after: text('after', { mode: 'json' }),
  ip: text('ip'),
  userAgent: text('user_agent'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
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