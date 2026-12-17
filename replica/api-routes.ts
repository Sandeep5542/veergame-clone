// VeerGame Clone — Typed API Routes (Next.js App Router)
// Use with: import { api } from '@/lib/api-routes'
// Then: api.auth.login.post({ phone, password, otp })

export const api = {
  // ============================================================================
  // AUTH
  // ============================================================================
  auth: {
    register: {
      post: {
        path: '/api/auth/register',
        input: { phone: string; otp: string; password: string; inviteCode?: string } as const,
        output: { user: User; session: Session } as const,
      },
    },
    login: {
      post: {
        path: '/api/auth/login',
        input: { phone: string; password: string; otp?: string } as const,
        output: { user: User; session: Session } as const,
      },
    },
    forgotPassword: {
      post: {
        path: '/api/auth/forgot-password',
        input: { phone: string } as const,
        output: { sent: boolean } as const,
      },
    },
    resetPassword: {
      post: {
        path: '/api/auth/reset-password',
        input: { phone: string; otp: string; newPassword: string } as const,
        output: { success: boolean } as const,
      },
    },
    twofa: {
      enable: {
        post: {
          path: '/api/auth/2fa/enable',
          input: {} as const,
          output: { secret: string; qrCodeUrl: string } as const,
        },
      },
      disable: {
        post: {
          path: '/api/auth/2fa/disable',
          input: { password: string; otp: string } as const,
          output: { success: boolean } as const,
        },
      },
      verify: {
        post: {
          path: '/api/auth/2fa/verify',
          input: { otp: string } as const,
          output: { verified: boolean } as const,
        },
      },
    },
  },

  // ============================================================================
  // USER PROFILE
  // ============================================================================
  user: {
    profile: {
      get: {
        path: '/api/user/profile',
        input: {} as const,
        output: { user: UserProfile; wallet: Wallet; vip: VipInfo } as const,
      },
    },
    updateProfile: {
      patch: {
        path: '/api/user/profile',
        input: { nickname?: string; avatarUrl?: string } as const,
        output: { user: UserProfile } as const,
      },
    },
    changePassword: {
      patch: {
        path: '/api/user/password',
        input: { oldPassword: string; newPassword: string } as const,
        output: { success: boolean } as const,
      },
    },
    changePhone: {
      patch: {
        path: '/api/user/phone',
        input: { newPhone: string; otp: string } as const,
        output: { success: boolean } as const,
      },
    },
    changeEmail: {
      patch: {
        path: '/api/user/email',
        input: { email: string; otp?: string } as const,
        output: { success: boolean } as const,
      },
    },
  },

  // ============================================================================
  // WALLET
  // ============================================================================
  wallet: {
    get: {
      get: {
        path: '/api/wallet',
        input: {} as const,
        output: Wallet as const,
      },
    },
    transactions: {
      get: {
        path: '/api/wallet/transactions',
        input: {
          page?: number;
          limit?: number;
          type?: TransactionType;
          status?: TransactionStatus;
          currency?: string;
          startDate?: string;
          endDate?: string;
        } as const,
        output: Paginated<Transaction> as const,
      },
    },
  },

  // ============================================================================
  // DEPOSITS
  // ============================================================================
  deposit: {
    upi: {
      create: {
        post: {
          path: '/api/wallet/deposit/upi',
          input: { amount: number } as const, // INR paise
          output: { order: RechargeOrder; qrCodeUrl: string; upiIntentUrl?: string } as const,
        },
      },
      verify: {
        post: {
          path: '/api/wallet/deposit/upi/verify',
          input: { orderId: string; utr: string } as const,
          output: { success: boolean; status: RechargeOrderStatus } as const,
        },
      },
    },
    bank: {
      create: {
        post: {
          path: '/api/wallet/deposit/bank',
          input: { amount: number; bankAccountId: string } as const,
          output: { order: RechargeOrder; bankDetails: BankDetails } as const,
        },
      },
    },
    usdt: {
      create: {
        post: {
          path: '/api/wallet/deposit/usdt',
          input: { network: 'TRC20' | 'ERC20'; amount?: number } as const,
          output: { order: RechargeOrder; address: string; qrCodeUrl: string } as const,
        },
      },
    },
    c2c: {
      create: {
        post: {
          path: '/api/wallet/deposit/c2c',
          input: { amount: number } as const,
          output: { order: RechargeOrder; counterparty: C2CCounterparty } as const,
        },
      },
    },
    history: {
      get: {
        path: '/api/wallet/deposit/history',
        input: { page?: number; limit?: number; status?: RechargeOrderStatus } as const,
        output: Paginated<RechargeOrder> as const,
      },
    },
    detail: {
      get: {
        path: '/api/wallet/deposit/:id',
        input: { id: string } as const,
        output: RechargeOrderDetail as const,
      },
    },
  },

  // ============================================================================
  // WITHDRAWALS
  // ============================================================================
  withdraw: {
    create: {
      post: {
        path: '/api/wallet/withdraw',
        input: {
          amount: number;
          currency: 'INR' | 'USDT' | 'ARB';
          method: WithdrawMethod;
          accountId: string; // bank_accounts / upi_accounts / usdt_addresses id
        } as const,
        output: { order: WithdrawOrder } as const,
      },
    },
    bank: {
      add: {
        post: {
          path: '/api/wallet/withdraw/bank',
          input: BankAccountInput as const,
          output: { account: BankAccount } as const,
        },
      },
    },
    upi: {
      add: {
        post: {
          path: '/api/wallet/withdraw/upi',
          input: { upiId: string } as const,
          output: { account: UpiAccount } as const,
        },
      },
    },
    usdt: {
      add: {
        post: {
          path: '/api/wallet/withdraw/usdt',
          input: { address: string; network: 'TRC20' | 'ERC20' | 'BEP20'; alias?: string } as const,
          output: { account: UsdtAddress } as const,
        },
      },
    },
    history: {
      get: {
        path: '/api/wallet/withdraw/history',
        input: { page?: number; limit?: number; status?: WithdrawOrderStatus } as const,
        output: Paginated<WithdrawOrder> as const,
      },
    },
    detail: {
      get: {
        path: '/api/wallet/withdraw/:id',
        input: { id: string } as const,
        output: WithdrawOrderDetail as const,
      },
    },
  },

  // ============================================================================
  // GAMES
  // ============================================================================
  games: {
    list: {
      get: {
        path: '/api/games',
        input: {} as const,
        output: GameWithConfig[] as const,
      },
    },
    currentIssue: {
      get: {
        path: '/api/games/:code/current-issue',
        input: { code: GameCode } as const,
        output: GameIssue as const,
      },
    },
    bet: {
      post: {
        path: '/api/games/:code/bet',
        input: {
          code: GameCode;
          issueNumber: string;
          betContent: BetContent;
          amount: number; // INR paise
        } as const,
        output: { bet: Bet; newBalance: number } as const,
      },
    },
    history: {
      get: {
        path: '/api/games/:code/history',
        input: { code: GameCode; page?: number; limit?: number; status?: BetStatus } as const,
        output: Paginated<BetWithIssue> as const,
      },
    },
    record: {
      get: {
        path: '/api/games/:code/records/:issue',
        input: { code: GameCode; issue: string } as const,
        output: GameIssueDetail as const,
      },
    },
  },

  // ============================================================================
  // PROMOTIONS
  // ============================================================================
  promotions: {
    list: {
      get: {
        path: '/api/promotions',
        input: {} as const,
        output: Promotion[] as const,
      },
    },
    commission: {
      get: {
        path: '/api/promotions/commission',
        input: { page?: number; limit?: number; startDate?: string; endDate?: string } as const,
        output: Paginated<CommissionRecord> as const,
      },
    },
    invitation: {
      get: {
        path: '/api/promotions/invitation',
        input: {} as const,
        output: { inviteCode: string; qrCodeUrl: string; teamStats: TeamStats } as const,
      },
    },
    teamReport: {
      get: {
        path: '/api/promotions/team-report',
        input: { page?: number; limit?: number; level?: number } as const,
        output: Paginated<TeamMember> as const,
      },
    },
    signin: {
      claim: {
        post: {
          path: '/api/promotions/signin',
          input: {} as const,
          output: { reward: number; streak: number } as const,
        },
      },
    },
    redeemGift: {
      post: {
        path: '/api/promotions/redeem-gift',
        input: { code: string } as const,
        output: { reward: number; type: string } as const,
      },
    },
  },

  // ============================================================================
  // VIP
  // ============================================================================
  vip: {
    get: {
      get: {
        path: '/api/vip',
        input: {} as const,
        output: VipDetail as const,
      },
    },
    claimRebate: {
      post: {
        path: '/api/vip/claim-rebate',
        input: { period: 'daily' | 'weekly' | 'monthly' } as const,
        output: { claimed: number; newBalance: number } as const,
      },
    },
  },

  // ============================================================================
  // STRONG BOX
  // ============================================================================
  strongbox: {
    get: {
      get: {
        path: '/api/strongbox',
        input: {} as const,
        output: StrongBox[] as const,
      },
    },
    deposit: {
      post: {
        path: '/api/strongbox/deposit',
        input: { productId: string; amount: number } as const,
        output: { box: StrongBox; newBalance: number } as const,
      },
    },
    withdraw: {
      post: {
        path: '/api/strongbox/withdraw',
        input: { boxId: string } as const,
        output: { withdrawn: number; newBalance: number } as const,
      },
    },
  },

  // ============================================================================
  // JACKPOT / TURNTABLE
  // ============================================================================
  jackpot: {
    get: {
      get: {
        path: '/api/jackpot',
        input: {} as const,
        output: JackpotState as const,
      },
    },
    play: {
      post: {
        path: '/api/jackpot/play',
        input: { betAmount: number } as const,
        output: { result: JackpotResult; newBalance: number } as const,
      },
    },
  },
  turntable: {
    get: {
      get: {
        path: '/api/turntable',
        input: {} as const,
        output: TurntableState as const,
      },
    },
    spin: {
      post: {
        path: '/api/turntable/spin',
        input: {} as const,
        output: { result: TurntableReward; newBalance: number } as const,
      },
    },
  },

  // ============================================================================
  // NOTIFICATIONS
  // ============================================================================
  notifications: {
    list: {
      get: {
        path: '/api/notifications',
        input: { page?: number; limit?: number; unreadOnly?: boolean } as const,
        output: Paginated<Notification> as const,
      },
    },
    markRead: {
      patch: {
        path: '/api/notifications/:id/read',
        input: { id: string } as const,
        output: { success: boolean } as const,
      },
    },
  },

  // ============================================================================
  // SETTINGS
  // ============================================================================
  settings: {
    languages: {
      get: {
        path: '/api/settings/languages',
        input: {} as const,
        output: { languages: Language[]; current: string } as const,
      },
    },
  },

  // ============================================================================
  // ADMIN (role: admin/finance/support)
  // ============================================================================
  admin: {
    dashboard: {
      get: {
        path: '/api/admin/dashboard',
        input: {} as const,
        output: AdminDashboardStats as const,
      },
    },
    users: {
      list: {
        get: {
          path: '/api/admin/users',
          input: { page?: number; limit?: number; search?: string; status?: UserStatus } as const,
          output: Paginated<AdminUserDetail> as const,
        },
      },
      detail: {
        get: {
          path: '/api/admin/users/:id',
          input: { id: string } as const,
          output: AdminUserDetail as const,
        },
      },
      update: {
        patch: {
          path: '/api/admin/users/:id',
          input: { id: string; status?: UserStatus; vipLevel?: number; note?: string } as const,
          output: { user: AdminUserDetail } as const,
        },
      },
    },
    deposits: {
      list: {
        get: {
          path: '/api/admin/deposits',
          input: { page?: number; limit?: number; status?: RechargeOrderStatus; startDate?: string; endDate?: string } as const,
          output: Paginated<AdminRechargeOrder> as const,
        },
      },
      approve: {
        patch: {
          path: '/api/admin/deposits/:id',
          input: { id: string; action: 'approve' | 'reject'; note?: string } as const,
          output: { order: AdminRechargeOrder } as const,
        },
      },
    },
    withdrawals: {
      list: {
        get: {
          path: '/api/admin/withdrawals',
          input: { page?: number; limit?: number; status?: WithdrawOrderStatus; currency?: string } as const,
          output: Paginated<AdminWithdrawOrder> as const,
        },
      },
      approve: {
        patch: {
          path: '/api/admin/withdrawals/:id',
          input: { id: string; action: 'approve' | 'reject'; note?: string } as const,
          output: { order: AdminWithdrawOrder } as const,
        },
      },
    },
    games: {
      list: {
        get: {
          path: '/api/admin/games',
          input: {} as const,
          output: AdminGameConfig[] as const,
        },
      },
      update: {
        patch: {
          path: '/api/admin/games/:code',
          input: { code: GameCode; config?: GameConfig; status?: GameStatus; minBet?: number; maxBet?: number } as const,
          output: { game: AdminGameConfig } as const,
        },
      },
    },
    promotions: {
      list: {
        get: {
          path: '/api/admin/promotions',
          input: {} as const,
          output: AdminPromotionConfig[] as const,
        },
      },
      update: {
        patch: {
          path: '/api/admin/promotions/:id',
          input: { id: string; config?: PromotionConfig; status?: boolean } as const,
          output: { promotion: AdminPromotionConfig } as const,
        },
      },
    },
    payments: {
      channels: {
        get: {
          path: '/api/admin/payments/channels',
          input: {} as const,
          output: PaymentChannel[] as const,
        },
      },
      updateChannel: {
        patch: {
          path: '/api/admin/payments/channels/:id',
          input: { id: string; config?: PaymentChannelConfig; status?: boolean; priority?: number } as const,
          output: { channel: PaymentChannel } as const,
        },
      },
    },
    kyc: {
      appeals: {
        get: {
          path: '/api/admin/kyc/appeals',
          input: { page?: number; limit?: number; status?: KycAppealStatus } as const,
          output: Paginated<KycAppeal> as const,
        },
      },
      review: {
        patch: {
          path: '/api/admin/kyc/appeals/:id',
          input: { id: string; action: 'approve' | 'reject'; note?: string } as const,
          output: { appeal: KycAppeal } as const,
        },
      },
    },
    announcements: {
      list: {
        get: {
          path: '/api/admin/announcements',
          input: { page?: number; limit?: number } as const,
          output: Paginated<Announcement> as const,
        },
      },
      create: {
        post: {
          path: '/api/admin/announcements',
          input: { title: string; content: string; type: AnnouncementType; target: string; linkUrl?: string; imageUrl?: string; startAt?: string; endAt?: string } as const,
          output: { announcement: Announcement } as const,
        },
      },
    },
  },

  // ============================================================================
  // WEBHOOKS (public, verified by signature)
  // ============================================================================
  webhooks: {
    razorpay: {
      post: {
        path: '/api/webhooks/razorpay',
        input: RazorpayWebhookPayload as const,
        output: { received: boolean } as const,
      },
    },
    stripe: {
      post: {
        path: '/api/webhooks/stripe',
        input: StripeWebhookPayload as const,
        output: { received: boolean } as const,
      },
    },
    blockbee: {
      post: {
        path: '/api/webhooks/blockbee',
        input: BlockBeeWebhookPayload as const,
        output: { received: boolean } as const,
      },
    },
  },
} as const;

// ============================================================================
// TYPE DEFINITIONS (mirrors Drizzle schema)
// ============================================================================

type User = {
  id: string;
  phone: string;
  email?: string;
  inviteCode: string;
  parentId?: string;
  vipLevel: number;
  vipExp: number;
  status: UserStatus;
  kycStatus: KycStatus;
  createdAt: string;
};

type Session = {
  token: string;
  expiresAt: string;
};

type UserProfile = User & {
  nickname?: string;
  avatarUrl?: string;
};

type Wallet = {
  userId: string;
  inrBalance: number;    // paise
  usdtBalance: number;   // 6 decimals
  arbBalance: number;    // 8 decimals
  frozenInr: number;
  frozenUsdt: number;
  frozenArb: number;
};

type Transaction = {
  id: string;
  userId: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;        // positive = credit, negative = debit
  currency: string;
  balanceAfter: number;
  referenceId?: string;
  referenceType?: string;
  method?: string;
  utr?: string;
  remark?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  completedAt?: string;
};

type RechargeOrder = {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  method: RechargeMethod;
  status: RechargeOrderStatus;
  paymentDetails: Record<string, unknown>;
  referenceId: string;
  utr?: string;
  qrCodeUrl?: string;
  expiresAt: string;
  confirmedAt?: string;
  createdAt: string;
};

type RechargeOrderDetail = RechargeOrder & {
  user: Pick<User, 'id' | 'phone' | 'nickname'>;
  transactions: Transaction[];
};

type WithdrawOrder = {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  method: WithdrawMethod;
  status: WithdrawOrderStatus;
  accountDetails: Record<string, unknown>;
  fee: number;
  actualAmount: number;
  utr?: string;
  txHash?: string;
  reviewedAt?: string;
  processedAt?: string;
  createdAt: string;
};

type WithdrawOrderDetail = WithdrawOrder & {
  user: Pick<User, 'id' | 'phone' | 'nickname' | 'kycStatus'>;
  transactions: Transaction[];
};

type BankAccount = {
  id: string;
  userId: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  accountHolder: string;
  upiId?: string;
  isDefault: boolean;
  verified: boolean;
  createdAt: string;
};

type UpiAccount = {
  id: string;
  userId: string;
  upiId: string;
  isDefault: boolean;
  verified: boolean;
  createdAt: string;
};

type UsdtAddress = {
  id: string;
  userId: string;
  address: string;
  network: 'TRC20' | 'ERC20' | 'BEP20';
  alias?: string;
  isDefault: boolean;
  verified: boolean;
  createdAt: string;
};

type BankAccountInput = {
  bankName: string;
  accountNumber: string;
  ifsc: string;
  accountHolder: string;
  upiId?: string;
};

type BankDetails = {
  bankName: string;
  accountNumber: string;
  ifsc: string;
  accountHolder: string;
  utrInstructions: string;
};

type C2CCounterparty = {
  name: string;
  upiId: string;
  amount: number;
  qrCodeUrl: string;
};

type GameCode = 'wingo' | 'k3' | 'd5' | 'trxwingo' | 'videowingo' | 'motorace' | 'bingo18' | '4d' | '5d' | 'changlong';

type GameWithConfig = {
  id: string;
  code: GameCode;
  name: string;
  type: string;
  status: GameStatus;
  config: GameConfig;
  minBet: number;
  maxBet: number;
  drawIntervalSeconds: number;
};

type GameConfig = {
  betTypes: BetTypeConfig[];
  drawTime: number;
  [key: string]: unknown;
};

type BetTypeConfig = {
  id: string;
  name: string;
  min?: number;
  max?: number;
  payout?: number;
  [key: string]: unknown;
};

type GameIssue = {
  id: string;
  gameId: string;
  issueNumber: string;
  status: GameIssueStatus;
  openAt: string;
  closeAt: string;
  drawAt?: string;
  result?: Record<string, unknown>;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce: number;
};

type GameIssueDetail = GameIssue & {
  game: GameWithConfig;
  bets: BetWithIssue[];
  totalBets: number;
  totalVolume: number;
};

type BetContent = Record<string, unknown>;

type Bet = {
  id: string;
  userId: string;
  gameId: string;
  issueId: string;
  issueNumber: string;
  betContent: BetContent;
  amount: number;
  currency: string;
  odds: number;
  potentialWin: number;
  status: BetStatus;
  result?: Record<string, unknown>;
  settledAt?: string;
  createdAt: string;
};

type BetWithIssue = Bet & {
  game: Pick<GameWithConfig, 'code' | 'name'>;
  issue: Pick<GameIssue, 'issueNumber' | 'drawAt' | 'result'>;
};

type Promotion = {
  id: string;
  type: PromotionType;
  name: string;
  config: Record<string, unknown>;
  status: boolean;
  startAt?: string;
  endAt?: string;
};

type CommissionRecord = {
  id: string;
  userId: string;
  fromUserId: string;
  level: number;
  amount: number;
  currency: string;
  betId?: string;
  commissionRate: number;
  status: TransactionStatus;
  createdAt: string;
};

type TeamStats = {
  directCount: number;
  totalCount: number;
  todayCommission: number;
  totalCommission: number;
};

type TeamMember = {
  id: string;
  phone: string;
  level: number;
  vipLevel: number;
  totalBets: number;
  todayCommission: number;
  totalCommission: number;
  joinedAt: string;
};

type VipInfo = {
  level: number;
  name: string;
  exp: number;
  nextLevelExp: number;
  dailyRebateRate: number;
  weeklyRebateRate: number;
  monthlyRebateRate: number;
  privileges: Record<string, unknown>;
};

type VipDetail = VipInfo & {
  todayRebate: number;
  weekRebate: number;
  monthRebate: number;
  canClaimDaily: boolean;
  canClaimWeekly: boolean;
  canClaimMonthly: boolean;
  levels: VipLevel[];
};

type VipLevel = {
  level: number;
  name: string;
  minExp: number;
  maxExp?: number;
  dailyRebateRate: number;
  weeklyRebateRate: number;
  monthlyRebateRate: number;
  privileges: Record<string, unknown>;
};

type StrongBox = {
  id: string;
  userId: string;
  principal: number;
  interestRate: number;
  status: StrongBoxStatus;
  startAt: string;
  matureAt: string;
  autoRenew: boolean;
  withdrawnAt?: string;
  totalInterestPaid: number;
};

type JackpotState = {
  pool: number;
  nextDrawAt: string;
  myTickets: number;
  recentWinners: JackpotWinner[];
};

type JackpotWinner = {
  userId: string;
  nickname: string;
  amount: number;
  wonAt: string;
};

type JackpotResult = {
  won: boolean;
  amount: number;
  numbers: number[];
  winningNumbers: number[];
};

type TurntableState = {
  segments: TurntableSegment[];
  freeSpins: number;
  cooldownUntil?: string;
};

type TurntableSegment = {
  id: string;
  type: 'cash' | 'bonus' | 'free_spin' | 'nothing';
  value: number;
  probability: number;
  label: string;
};

type TurntableReward = {
  type: 'cash' | 'bonus' | 'free_spin' | 'nothing';
  value: number;
  message: string;
};

type Notification = {
  id: string;
  userId: string;
  title: string;
  content: string;
  type: AnnouncementType;
  linkUrl?: string;
  isRead: boolean;
  createdAt: string;
};

type Language = {
  code: string;
  name: string;
  nativeName: string;
};

// Admin types
type AdminDashboardStats = {
  users: { total: number; active: number; newToday: number; banned: number };
  wallet: { totalInr: number; totalUsdt: number; totalArb: number };
  deposits: { pending: number; todayAmount: number; todayCount: number };
  withdrawals: { pending: number; todayAmount: number; todayCount: number };
  bets: { todayCount: number; todayVolume: number; pendingSettlement: number };
  games: { active: number; maintenance: number };
};

type AdminUserDetail = UserProfile & {
  wallet: Wallet;
  kycStatus: KycStatus;
  totalDeposits: number;
  totalWithdrawals: number;
  totalBets: number;
  lastLoginAt?: string;
  lastLoginIp?: string;
};

type AdminRechargeOrder = RechargeOrderDetail & {
  user: Pick<User, 'id' | 'phone' | 'nickname' | 'vipLevel' | 'status'>;
};

type AdminWithdrawOrder = WithdrawOrderDetail & {
  user: Pick<User, 'id' | 'phone' | 'nickname' | 'vipLevel' | 'kycStatus' | 'status'>;
};

type AdminGameConfig = GameWithConfig & {
  todayVolume: number;
  todayBets: number;
  pendingIssues: number;
};

type AdminPromotionConfig = Promotion & {
  stats: { participants: number; totalPaid: number; todayPaid: number };
};

type PaymentChannel = {
  id: string;
  type: PaymentChannelType;
  provider: string;
  name: string;
  config: Record<string, unknown>;
  status: boolean;
  limits: Record<string, unknown>;
  priority: number;
  supportedCurrencies: string[];
};

type PaymentChannelConfig = Record<string, unknown>;

type KycAppeal = {
  id: string;
  userId: string;
  userPhone: string;
  type: KycAppealType;
  orderId: string;
  orderType: 'recharge' | 'withdraw';
  evidenceImages: string[];
  status: KycAppealStatus;
  adminNote?: string;
  reviewedAt?: string;
  createdAt: string;
};

type Announcement = {
  id: string;
  title: string;
  content: string;
  type: AnnouncementType;
  target: string;
  linkUrl?: string;
  imageUrl?: string;
  startAt: string;
  endAt?: string;
  priority: number;
  isActive: boolean;
  createdBy?: string;
  createdAt: string;
};

// Webhook payloads
type RazorpayWebhookPayload = {
  event: string;
  payload: {
    payment: {
      entity: {
        id: string;
        amount: number;
        currency: string;
        status: string;
        order_id: string;
        method: string;
        vpa?: string;
        bank?: string;
        wallet?: string;
        card?: { last4: string; network: string };
        upi?: { vpa: string; flow: string };
      };
    };
  };
};

type StripeWebhookPayload = {
  id: string;
  type: string;
  data: {
    object: {
      id: string;
      amount: number;
      currency: string;
      status: string;
      payment_intent?: string;
      customer?: string;
      metadata?: Record<string, string>;
    };
  };
};

type BlockBeeWebhookPayload = {
  transaction_id: string;
  address: string;
  confirmations: number;
  value: number; // in base units (satoshis/wei)
  coin: 'USDT_TRC20' | 'USDT_ERC20';
  status: 'confirmed' | 'pending';
  invoice_id: string;
  custom_id?: string;
};

// Utility types
type Paginated<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

// Enums (matching DB)
type UserStatus = 'active' | 'banned' | 'pending_kyc' | 'frozen';
type KycStatus = 'none' | 'pending' | 'verified' | 'rejected';
type TransactionType = 'recharge' | 'withdraw' | 'bet' | 'win' | 'commission' | 'rebate' | 'interest' | 'bonus' | 'gift' | 'refund' | 'fee' | 'adjustment';
type TransactionStatus = 'pending' | 'success' | 'failed' | 'cancelled' | 'expired';
type RechargeMethod = 'upi' | 'bank' | 'usdt' | 'c2c' | 'card' | 'wallet';
type WithdrawMethod = 'bank' | 'upi' | 'usdt' | 'c2c';
type RechargeOrderStatus = 'pending' | 'paid' | 'confirmed' | 'failed' | 'cancelled' | 'expired';
type WithdrawOrderStatus = 'pending' | 'pending_review' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed' | 'cancelled';
type GameStatus = 'active' | 'maintenance' | 'disabled';
type BetStatus = 'pending' | 'won' | 'lost' | 'cancelled' | 'refunded';
type GameIssueStatus = 'open' | 'closed' | 'drawing' | 'settled' | 'cancelled';
type PromotionType = 'commission' | 'rebate' | 'signin' | 'first_recharge' | 'invitation' | 'turntable' | 'jackpot' | 'coupon' | 'gift' | 'vip_rebate' | 'strongbox';
type StrongBoxStatus = 'active' | 'matured' | 'withdrawn' | 'cancelled';
type AnnouncementType = 'banner' | 'notification' | 'force_popup';
type PaymentChannelType = 'upi' | 'bank' | 'usdt' | 'c2c' | 'card';
type KycAppealType = 'recharge' | 'withdraw';
type KycAppealStatus = 'pending' | 'approved' | 'rejected';