/* VeerGame Clone — API Response Types */

import type { User, Wallet, Transaction, RechargeOrder, WithdrawOrder, BankAccount, UpiAccount, UsdtAddress, Game, GameIssue, Bet, Promotion, CommissionRecord, VipLevel, VipRecord, StrongBox, Announcement, AdminUser, KycAppeal, PaymentChannel, AdminAction } from '@/db/schema';

// Auth
export interface AuthRegisterResponse {
  user: {
    id: string;
    phone: string;
    inviteCode: string;
    vipLevel: number;
    vipExp: number;
    status: string;
  };
  session: { token: string };
}

export interface AuthLoginResponse {
  user: {
    id: string;
    phone: string;
    email: string | null;
    inviteCode: string;
    vipLevel: number;
    vipExp: number;
    status: string;
  };
  session: { token: string };
}

export interface AuthSendOtpResponse {
  sent: boolean;
  message: string;
}

// User
export interface UserProfileResponse {
  user: User;
  wallet: Wallet;
  vip: {
    level: number;
    name: string;
    exp: number;
    nextLevelExp: number | null;
    dailyRebateRate: number;
    weeklyRebateRate: number;
    monthlyRebateRate: number;
    privileges: Record<string, unknown>;
    todayRebate: number;
    weekRebate: number;
    monthRebate: number;
  };
}

export interface UserUpdateProfileResponse {
  user: User;
}

export interface UserChangePasswordResponse {
  success: boolean;
}

export interface UserChangePhoneResponse {
  success: boolean;
}

export interface UserChangeEmailResponse {
  success: boolean;
}

// Wallet
export interface WalletResponse extends Wallet {}

export interface WalletTransactionsResponse {
  data: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Deposits
export interface DepositCreateResponse {
  order: RechargeOrder;
  qrCodeUrl: string;
  upiIntentUrl?: string;
}

export interface DepositVerifyResponse {
  success: boolean;
  status: string;
}

export interface DepositHistoryResponse {
  data: RechargeOrder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DepositDetailResponse extends RechargeOrder {
  user: Pick<User, 'id' | 'phone' | 'nickname'>;
  transactions: Transaction[];
}

// Withdrawals
export interface WithdrawCreateResponse {
  order: WithdrawOrder;
}

export interface WithdrawBankAddResponse {
  account: BankAccount;
}

export interface WithdrawUpiAddResponse {
  account: UpiAccount;
}

export interface WithdrawUsdtAddResponse {
  account: UsdtAddress;
}

export interface WithdrawHistoryResponse {
  data: WithdrawOrder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface WithdrawDetailResponse extends WithdrawOrder {
  user: Pick<User, 'id' | 'phone' | 'nickname' | 'kycStatus'>;
  transactions: Transaction[];
}

// Games
export interface GamesListResponse {
  data: (Game & { config: Record<string, unknown> })[];
}

export interface GameCurrentIssueResponse {
  id: string;
  gameId: string;
  issueNumber: string;
  status: string;
  openAt: number;
  closeAt: number;
  drawAt: number | null;
  result: Record<string, unknown> | null;
  serverSeedHash: string | null;
  clientSeed: string | null;
  nonce: number;
}

export interface GameBetResponse {
  bet: Bet;
  newBalance: number;
}

export interface GameHistoryResponse {
  data: (Bet & { game: Pick<Game, 'code' | 'name'>; issue: Pick<GameIssue, 'issueNumber' | 'drawAt' | 'result'> })[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface GameRecordResponse {
  id: string;
  gameId: string;
  issueNumber: string;
  status: string;
  openAt: number;
  closeAt: number;
  drawAt: number | null;
  result: Record<string, unknown> | null;
  serverSeedHash: string | null;
  clientSeed: string | null;
  nonce: number;
  game: { code: string; name: string };
  bets: (Bet & { user: Pick<User, 'id' | 'phone'> })[];
  totalBets: number;
  totalVolume: number;
}

// Promotions
export interface PromotionsListResponse {
  data: Promotion[];
}

export interface CommissionResponse {
  data: CommissionRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface InvitationResponse {
  inviteCode: string;
  qrCodeUrl: string;
  teamStats: {
    directCount: number;
    totalCount: number;
    todayCommission: number;
    totalCommission: number;
  };
}

export interface TeamReportResponse {
  data: {
    id: string;
    phone: string;
    level: number;
    vipLevel: number;
    totalBets: number;
    todayCommission: number;
    totalCommission: number;
    joinedAt: number;
  }[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SignInResponse {
  reward: number;
  streak: number;
}

export interface RedeemGiftResponse {
  reward: number;
  type: string;
}

// VIP
export interface VipResponse {
  level: number;
  name: string;
  exp: number;
  nextLevelExp: number;
  dailyRebateRate: number;
  weeklyRebateRate: number;
  monthlyRebateRate: number;
  privileges: Record<string, unknown>;
  todayRebate: number;
  weekRebate: number;
  monthRebate: number;
  canClaimDaily: boolean;
  canClaimWeekly: boolean;
  canClaimMonthly: boolean;
  levels: VipLevel[];
}

export interface VipClaimRebateResponse {
  claimed: number;
  newBalance: number;
}

// Strong Box
export interface StrongBoxResponse {
  data: StrongBox[];
}

export interface StrongBoxDepositResponse {
  box: StrongBox;
  newBalance: number;
}

export interface StrongBoxWithdrawResponse {
  withdrawn: number;
  newBalance: number;
}

// Jackpot / Turntable
export interface JackpotResponse {
  pool: number;
  nextDrawAt: number;
  myTickets: number;
  recentWinners: {
    userId: string;
    nickname: string;
    amount: number;
    wonAt: number;
  }[];
}

export interface JackpotPlayResponse {
  result: {
    won: boolean;
    amount: number;
    numbers: number[];
    winningNumbers: number[];
  };
  newBalance: number;
}

export interface TurntableResponse {
  segments: {
    id: string;
    type: 'cash' | 'bonus' | 'free_spin' | 'nothing';
    value: number;
    probability: number;
    label: string;
  }[];
  freeSpins: number;
  cooldownUntil: number | null;
}

export interface TurntableSpinResponse {
  result: {
    type: 'cash' | 'bonus' | 'free_spin' | 'nothing';
    value: number;
    message: string;
  };
  newBalance: number;
}

// Notifications
export interface NotificationsResponse {
  data: {
    id: string;
    userId: string;
    title: string;
    content: string;
    type: string;
    linkUrl: string | null;
    isRead: boolean;
    createdAt: number;
  }[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface NotificationReadResponse {
  success: boolean;
}

// Settings
export interface LanguagesResponse {
  languages: { code: string; name: string; nativeName: string }[];
  current: string;
}

// Admin - Dashboard
export interface AdminDashboardResponse {
  users: { total: number; active: number; newToday: number; banned: number };
  wallet: { totalInr: number; totalUsdt: number; totalArb: number };
  deposits: { pending: number; todayAmount: number; todayCount: number };
  withdrawals: { pending: number; todayAmount: number; todayCount: number };
  bets: { todayCount: number; todayVolume: number; pendingSettlement: number };
  games: { active: number; maintenance: number };
}

// Admin - Users
export interface AdminUserListResponse {
  data: (User & {
    wallet: Wallet | null;
    totalDeposits: number;
    totalWithdrawals: number;
    totalBets: number;
  })[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminUserDetailResponse extends User {
  wallet: Wallet | null;
  kycStatus: string;
  totalDeposits: number;
  totalWithdrawals: number;
  totalBets: number;
  lastLoginAt: number | null;
  lastLoginIp: string | null;
}

export interface AdminUserUpdateResponse {
  user: AdminUserDetailResponse;
}

// Admin - Deposits
export interface AdminDepositListResponse {
  data: (RechargeOrder & {
    user: Pick<User, 'id' | 'phone' | 'nickname' | 'vipLevel' | 'status'>;
  })[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminDepositActionResponse {
  order: RechargeOrder & {
    user: Pick<User, 'id' | 'phone' | 'nickname' | 'vipLevel' | 'status'>;
  };
}

// Admin - Withdrawals
export interface AdminWithdrawalListResponse {
  data: (WithdrawOrder & {
    user: Pick<User, 'id' | 'phone' | 'nickname' | 'vipLevel' | 'kycStatus' | 'status'>;
  })[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminWithdrawalActionResponse {
  order: WithdrawOrder & {
    user: Pick<User, 'id' | 'phone' | 'nickname' | 'vipLevel' | 'kycStatus' | 'status'>;
  };
}

// Admin - Games
export interface AdminGamesListResponse {
  data: (Game & {
    config: Record<string, unknown>;
    todayVolume: number;
    todayBets: number;
    pendingIssues: number;
  })[];
}

export interface AdminGameUpdateResponse {
  game: Game & { config: Record<string, unknown> };
}

// Admin - Promotions
export interface AdminPromotionsListResponse {
  promotions: (Promotion & {
    stats: { participants: number; totalPaid: number; todayPaid: number };
  })[];
  vipLevels: VipLevel[];
  strongBoxes: StrongBox[];
}

export interface AdminPromotionUpdateResponse {
  promotion: Promotion;
}

// Admin - Payments
export interface AdminPaymentsListResponse {
  data: PaymentChannel[];
}

export interface AdminPaymentUpdateResponse {
  channel: PaymentChannel;
}

// Admin - KYC
export interface AdminKycListResponse {
  data: (KycAppeal & {
    user: Pick<User, 'phone' | 'vipLevel' | 'kycStatus'>;
    order: { amount: number; method: string };
  })[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminKycActionResponse {
  appeal: KycAppeal;
}

// Admin - Announcements
export interface AdminAnnouncementsListResponse {
  data: Announcement[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminAnnouncementCreateResponse {
  announcement: Announcement;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Generic error
export interface ErrorResponse {
  error: string;
}