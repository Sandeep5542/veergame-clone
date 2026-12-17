/* Admin API Response Types */

// Admin Dashboard
export interface AdminDashboardStats {
  users: { total: number; active: number; newToday: number; banned: number };
  wallet: { totalInr: number; totalUsdt: number; totalArb: number };
  deposits: { pending: number; todayAmount: number; todayCount: number };
  withdrawals: { pending: number; todayAmount: number; todayCount: number };
  bets: { todayCount: number; todayVolume: number; pendingSettlement: number };
  games: { active: number; maintenance: number };
}

// Admin Users
export interface AdminUserDetail {
  id: string;
  phone: string;
  email: string | null;
  inviteCode: string;
  parentId: string | null;
  vipLevel: number;
  vipExp: number;
  status: string;
  kycStatus: string;
  lastLoginAt: number | null;
  lastLoginIp: string | null;
  createdAt: number;
  wallet: { inrBalance: number; usdtBalance: number; arbBalance: number } | null;
  totalDeposits: number;
  totalWithdrawals: number;
  totalBets: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Admin Deposits
export interface AdminRechargeOrder {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  paymentDetails: Record<string, unknown>;
  referenceId: string;
  utr: string | null;
  qrCodeUrl: string | null;
  expiresAt: number;
  confirmedAt: number | null;
  adminNote: string | null;
  createdAt: number;
  user: {
    phone: string;
    nickname: string;
    vipLevel: number;
    status: string;
  };
}

// Admin Withdrawals
export interface AdminWithdrawOrder {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  accountDetails: Record<string, unknown>;
  fee: number;
  actualAmount: number;
  utr: string | null;
  txHash: string | null;
  reviewedAt: number | null;
  adminNote: string | null;
  processedAt: number | null;
  createdAt: number;
  user: {
    phone: string;
    vipLevel: number;
    kycStatus: string;
    status: string;
  };
}

// Admin Games
export interface AdminGameConfig {
  id: string;
  code: string;
  name: string;
  type: string;
  status: string;
  config: Record<string, unknown>;
  minBet: number;
  maxBet: number;
  drawIntervalSeconds: number;
  sortOrder: number;
  todayVolume: number;
  todayBets: number;
  pendingIssues: number;
  createdAt: number;
  updatedAt: number;
}

// Admin Promotions
export interface AdminPromotionConfig {
  id: string;
  type: string;
  name: string;
  config: Record<string, unknown>;
  status: boolean;
  startAt: number | null;
  endAt: number | null;
  createdAt: number;
  updatedAt: number;
  stats: { participants: number; totalPaid: number; todayPaid: number };
}

export interface VipLevel {
  level: number;
  name: string;
  minExp: number;
  maxExp: number | null;
  dailyRebateRate: number;
  weeklyRebateRate: number;
  monthlyRebateRate: number;
  privileges: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

export interface StrongBox {
  id: string;
  principal: number;
  interestRate: number;
  status: string;
  startAt: number;
  matureAt: number;
  autoRenew: boolean;
  totalInterestPaid: number;
  createdAt: number;
  updatedAt: number;
}

export interface AdminPromotionsListResponse {
  promotions: AdminPromotionConfig[];
  vipLevels: VipLevel[];
  strongBoxes: StrongBox[];
}

// Admin Payments
export interface AdminPaymentChannel {
  id: string;
  type: string;
  provider: string;
  name: string;
  config: Record<string, unknown>;
  status: boolean;
  limits: Record<string, unknown>;
  priority: number;
  supportedCurrencies: string[];
  createdAt: number;
  updatedAt: number;
}

export interface AdminPaymentsListResponse {
  data: AdminPaymentChannel[];
}

// Admin KYC
export interface AdminKycAppeal {
  id: string;
  userId: string;
  type: string;
  orderId: string;
  evidenceImages: string[];
  status: string;
  adminNote: string | null;
  reviewedAt: number | null;
  createdAt: number;
  user: {
    phone: string;
    vipLevel: number;
    kycStatus: string;
  };
  order: {
    amount: number;
    method: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Admin Announcements
export interface AdminAnnouncement {
  id: string;
  title: string;
  content: string;
  type: string;
  target: string;
  linkUrl: string | null;
  imageUrl: string | null;
  startAt: number;
  endAt: number | null;
  priority: number;
  isActive: boolean;
  createdBy: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface AdminAnnouncementsListResponse {
  data: AdminAnnouncement[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Generic paginated response
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}