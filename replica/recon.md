# VeerGame Clone — Recon Map

**Source:** https://veergame34.com  
**Platform:** Web (Vue 3 + Vite SPA)  
**API Base:** https://api.veergameapi.com  
**Tenant:** ar102  
**Date:** 2026-12-17

---

## 1. Scope

| Item | Decision |
|------|----------|
| **App** | VeerGame (veergame34.com) |
| **Platform** | Web (responsive, mobile-first SPA) |
| **Slice** | Full platform: user games, wallet (deposit/withdraw), promotions, VIP, admin panel |
| **For** | Own business — launch as independent gaming platform |

---

## 2. Sources

| Source | URL | Value |
|--------|-----|-------|
| Main site | https://veergame34.com | Public marketing, landing |
| JS bundle | https://veergame34.com/assets/js/index-rD2-z6lZ.js | All routes, components, API endpoints, UI strings |
| Config API | https://veergame34.com/web/config?_key=ar102 | Tenant config |
| API base | https://api.veergameapi.com | Backend endpoints (inferred from JS) |
| User account | (user has credentials) | Authenticated flows, real states |

---

## 3. Screen Inventory (S-IDs)

| ID | Screen | Route | Purpose | Key Components | States |
|----|--------|-------|---------|----------------|--------|
| S01 | Landing / Home | `/` | Marketing, game preview, login/register CTAs | NavBar, BannerList, GamePreview | loaded, maintenance |
| S02 | Login | `/login` | Phone/email + password, OTP, forget password | PasswordInput, OtpGrab, Captcha | empty, loading, error, success |
| S03 | Register | `/register` | Phone + OTP, invite code, password | OtpGrab, PasswordInput | empty, loading, error, success |
| S04 | Forget Password | `/rpwd` | Reset via phone/email OTP | OtpGrab, PasswordInput | empty, loading, error, success |
| S05 | Main Dashboard | `/main` | User hub: balance, quick actions, game categories | NavBar, Balance, QuickRecharge, GameGrid | loaded, empty (new user) |
| S06 | Wallet Overview | `/wallet` | Total balance, recharge/withdraw shortcuts, transaction history | Balance, RechargeBtn, WithdrawBtn, TransAction | loaded, loading |
| S07 | Deposit (Recharge) | `/wallet/Recharge` | Choose amount, method (UPI, Bank, USDT, C2C), pay | Recharge, RechargeUsdt, OtherPay, BankList | empty, amount selected, paying, success, failed |
| S08 | Deposit History | `/wallet/RechargeHistory` | List of deposits with status, filter by date/type | RechargeHistory, RechargeDetail | loaded, empty, loading |
| S09 | Withdraw | `/wallet/Withdraw` | Choose method, add account (bank/UPI/USDT), enter amount | Withdraw, AddBankCard, AddUpi, AddUSDT, AddFastUpi | empty, account added, amount entered, submitting, success, failed |
| S10 | Withdraw History | `/wallet/WithdrawHistory` | List of withdrawals with status | WithdrawHistory, WithdrawHistoryDetail | loaded, empty, loading |
| S11 | Transaction History | `/wallet/TransAction` | Unified deposit/withdraw/bet records, date picker | TransAction, pickDate | loaded, empty, loading |
| S12 | Game Lobby | `/main` + game routes | All games: WinGo, K3, D5, TrxWinGo, VideoWinGo, MotoRace, Bingo18, 4D, 5D, ChangLong | AllGames, AllOnlineGames, SaasChangLong, GameBetting | loaded, maintenance, empty |
| S13 | Game Play — WinGo | `/saasLottery/WinGo` | Number betting, quick pick, history | GameBetting, MyGameRecord | betting, waiting result, won, lost |
| S14 | Game Play — K3 | `/saasLottery/K3` | Dice game, multiple bet types | GameBetting, MyGameRecord | betting, waiting result, won, lost |
| S15 | Game Play — 5D | `/saasLottery/D5` | 5-digit lottery | GameBetting, MyGameRecord | betting, waiting result, won, lost |
| S16 | Game Play — TrxWinGo | `/saasLottery/TrxWinGo` | TRX-based quick game | GameBetting, MyGameRecord | betting, waiting result, won, lost |
| S17 | Game Play — VideoWinGo | `/saasLottery/VideoWinGo` | Video-based lottery | GameBetting, MyGameRecord | betting, waiting result, won, lost |
| S18 | Game Play — MotoRace | `/saasLottery/MotoRace` | Racing game | GameBetting, MyGameRecord | betting, waiting result, won, lost |
| S19 | Game Play — Bingo18 | `/saasLottery/Bingo18` | Bingo-style | GameBetting, MyGameRecord | betting, waiting result, won, lost |
| S20 | Game Play — 4D/5D | `/saasLottery/4D` `/saasLottery/5D` | 4D/5D lottery | Get4DGameConfig, Get5DOddsList | betting, waiting result, won, lost |
| S21 | Game Records | `/main/MyGameRecord` | User's bet history per game | MyGameRecord, MayrecordList | loaded, empty, loading |
| S22 | Promotions Hub | `/promotion` | All promos: commission, rebate, invitation, team | PromotionRule, MyCommission, MyInvitation | loaded, empty |
| S23 | My Commission | `/promotion/MyCommission` | Referral earnings, subordinates | MyCommission, MyCommissionDetail | loaded, empty |
| S24 | My Invitation | `/promotion/MyInvitation` | Invite code, QR, team tree | MyInvitation, InvitationDetail | loaded, empty |
| S25 | Team Report | `/promotion/TeamReport` | Downline performance | TeamReport, TeamReportDetail | loaded, empty |
| S26 | VIP Center | `/vip` | VIP levels, rebate details, progress | Vip, VipRebateDetails, RecordVsruleHistory | loaded, loading |
| S27 | Strong Box (Vault) | `/main/StrongBox` | Savings/interest product | StrongBox, StrongBoxRecord, StrongBoxAbout | loaded, empty |
| S28 | Super Jackpot | `/main/SuperJackpot` | Jackpot games, rules, stars | SuperJackpot, rule, star | loaded, playing |
| S29 | Turntable / Lucky Wheel | `/turntable` | Spin wheel rewards | Turntable, withdrawHistory | loaded, spinning, result |
| S30 | Settings Center | `/main/SettingCenter` | Profile, security, notifications | SettingCenter, BindEmail, LoginPassword, UpdatePhone | loaded |
| S31 | Bind Phone/Email | `/main/SettingCenter/UpdatePhone` `/BindEmail` | Verify and bind contact | BindPhone, BindEmail, EmailVerifyCode | empty, verifying, success |
| S32 | Login Password | `/main/SettingCenter/LoginPassword` | Change password | PasswordInput | empty, loading, success |
| S33 | Google 2FA | `/BindGoogleVerify` `/CloseGoogleVerify` | Enable/disable 2FA | GoogleVerify | empty, qr shown, verified |
| S34 | Notification Center | `/main/Notification` | System announcements, promo alerts | NotifyCenterView, NotifyCenterList | loaded, empty |
| S35 | Customer Service | `/CustomerService` | Live chat (Tawk.to), FAQ | CustomerService | loaded |
| S36 | Activity Center | `/main/ActivityCenter` | Events, tasks, rewards | GetActivityList, ActivityReceiveRewardDialog | loaded, empty |
| S37 | Continuous Sign-in | `/main/ContinuousSignIn` | Daily login rewards | GetContinuousSinInList | loaded, claimed |
| S38 | Recharge Coupon | `/main/RechargeCoupon` | Coupon codes for deposit bonus | RechargeCoupon | loaded, empty |
| S39 | Redeem Gift | `/main/RedeemGift` | Gift code redemption | RedeemGift | empty, success, invalid |
| S40 | Language Selection | `/main/Language` | Multi-language (EN, HI, etc.) | Language selector | loaded |
| S41 | Download Center | `/downloadCenter` | App download links (Android/iOS) | GetAppDownloadUrl | loaded |
| S42 | Maintenance | `/maintenance` | Site down page | Maintain | shown during maintenance |
| S43 | Admin — Dashboard | `/admin` (inferred) | Overview stats, users, revenue | AdminNav, StatsCards | admin only |
| S44 | Admin — User Management | `/admin/users` (inferred) | List, search, edit, ban users | UserTable, UserDetail, BanModal | admin only |
| S45 | Admin — Wallet Management | `/admin/wallet` (inferred) | Deposits, withdrawals, manual approve | RechargeTable, WithdrawTable, ManualApprove | admin only |
| S46 | Admin — Game Management | `/admin/games` (inferred) | Configure odds, enable/disable games | GameConfig, OddsEditor | admin only |
| S47 | Admin — Promotion Config | `/admin/promotions` (inferred) | Commission rates, VIP levels, bonuses | PromotionConfig, VipConfig | admin only |
| S48 | Admin — Bank/Payment Config | `/admin/payments` (inferred) | UPI IDs, bank accounts, USDT addresses | BankList, UpiConfig, UsdtConfig | admin only |
| S49 | Admin — KYC/AML | `/admin/kyc` (inferred) | Review appeals, verify users | KycAppealTable, KycReview | admin only |
| S50 | Admin — Announcements | `/admin/announcements` (inferred) | Create/edit banners, notifications | AnnouncementEditor, BannerList | admin only |

---

## 4. User Flows (F-IDs)

| ID | Flow | Screens | Edge Cases |
|----|------|---------|------------|
| F01 | **Guest → Register → Login** | S01 → S03 → S02 → S05 | Invite code invalid, OTP expired, phone already registered |
| F02 | **Login → Deposit (UPI)** | S05 → S06 → S07 → pay via UPI app → S08 | Wrong amount, UPI app not installed, timeout, manual UTR submit |
| F03 | **Login → Deposit (USDT)** | S05 → S06 → S07 → S07(USDT) → send crypto → S08 | Wrong network, address expired, under minimum |
| F04 | **Login → Deposit (Bank Transfer)** | S05 → S06 → S07 → bank details → transfer → submit UTR → S08 | Wrong IFSC, amount mismatch, manual review |
| F05 | **Login → Withdraw (Bank/UPI/USDT)** | S05 → S06 → S09 → add account → enter amount → submit → S10 | Insufficient balance, daily limit, KYC required, account not verified |
| F06 | **Play WinGo (core game loop)** | S05 → S12 → S13 → bet → wait result → S21 | Network lag, bet rejected, insufficient balance mid-bet |
| F07 | **Play K3 / 5D / other games** | S05 → S12 → S14/S15/... → bet → result → S21 | Game under maintenance, odds changed |
| F08 | **Check Transaction History** | S05 → S06 → S11 → filter → export | Large date range, empty state |
| F09 | **Claim Promotion / Referral** | S05 → S22 → S23/S24 → share invite → earn commission | Self-referral blocked, commission pending |
| F10 | **VIP Progress & Rebate** | S05 → S26 → view level → claim rebate | Level downgrade, rebate calculation |
| F11 | **Strong Box (Savings)** | S05 → S27 → deposit → earn interest → withdraw | Lock period, early withdrawal penalty |
| F12 | **Super Jackpot / Turntable** | S05 → S28/S29 → play → win/lose → record | Daily limit, reward claim |
| F13 | **Settings: 2FA, Password, Phone** | S05 → S30 → S31/S32/S33 | 2FA loss recovery, password strength |
| F14 | **Admin: Approve Deposit** | S43 → S45 → review UTR → approve/reject → notify user | Duplicate UTR, amount mismatch, fraud |
| F15 | **Admin: Approve Withdrawal** | S43 → S45 → review → approve/reject → process | Insufficient hot wallet, user KYC fail |
| F16 | **Admin: Manage Games/Odds** | S43 → S46 → edit odds → save → propagate | Live bets affected, rollback |
| F17 | **Admin: Configure Payments** | S43 → S48 → add UPI/bank/USDT → test → enable | Invalid credentials, network down |

---

## 5. Components (Shared UI Parts)

| Component | Variants | States | Screens Used |
|-----------|----------|--------|--------------|
| NavBar | bottom (mobile), top (desktop) | active tab, notification badge | All user screens |
| Balance Display | main, compact | loading, error, zero | S05, S06, S12 |
| Button | primary, secondary, danger, ghost | disabled, loading, success | All forms |
| Input / PasswordInput | text, password, OTP, amount | error, success, disabled | S02, S03, S07, S09, S32 |
| OtpGrab / OtpGrabAppeal | auto-detect, manual | waiting, verified, expired | S02, S03, S07, S09 |
| GameCard | grid, list | maintenance, hot, new | S12 |
| BetPanel | quick pick, manual, multi | betting, locked, settled | S13-S20 |
| TransactionRow | deposit, withdraw, bet, commission | pending, success, failed, cancelled | S08, S10, S11, S21 |
| Modal / Dialog | confirm, form, info | open, closing | All |
| Toast / NotifyBanner | success, error, warning, info | dismissible, auto-hide | Global |
| TabBar / SegmentedControl | 2-5 tabs | active, disabled | S06, S11, S22, S26 |
| DatePicker / PickDate | single, range | open, selected | S11, S21 |
| BankCard / UpiCard / UsdtCard | display, edit, delete | verified, pending | S07, S09 |
| VipBadge / LevelTag | each level | current, next, locked | S05, S26 |
| ProgressBar / CircularProgress | deposit, VIP, jackpot | indeterminate, value | S07, S26, S28 |
| QRCodeDisplay | UPI, USDT, invite | loaded, error | S07, S09, S24 |
| LoadingView / Skeleton | full page, component | loading | All async screens |
| EmptyState | illustration, action button | empty | S08, S10, S21, S23 |
| AnnouncementDialog | forced, dismissible | shown, read | S01, S05 |
| AgeGateDialog | 18+ verification | accepted, rejected | S01 (first visit) |

---

## 6. Inferred Data Model

| Entity | Fields | Evidence | Confidence |
|--------|--------|----------|------------|
| **User** | id, phone, email, password_hash, google_2fa_secret, invite_code, parent_id (referrer), vip_level, vip_exp, balance, frozen_balance, status (active/banned), kyc_status, created_at, last_login_at | Login, register, profile, VIP, referral routes | High |
| **Wallet** | user_id (FK), main_balance, usdt_balance, arb_balance, frozen_amount, updated_at | Balance API, multiple currency routes | High |
| **Transaction** | id, user_id (FK), type (recharge/withdraw/bet/win/commission/rebate/interest), amount, currency, status (pending/success/failed/cancelled), method (upi/bank/usdt/c2c), reference_id, utr, remark, created_at, completed_at | RechargeHistory, WithdrawHistory, TransAction, MyGameRecord | High |
| **RechargeOrder** | id, user_id (FK), amount, currency, method, status, payment_details (json: upi_id, bank_account, usdt_address), utr, qr_code, expires_at, callback_url, created_at | CreateRechargeOrderV3, RechargeUsdt, RechargeArUpi | High |
| **WithdrawOrder** | id, user_id (FK), amount, currency, method, status, account_details (json: bank, upi, usdt), fee, actual_amount, utr, admin_note, reviewed_by, reviewed_at, created_at | Withdraw, AddBankCard, WithdrawHistory | High |
| **BankAccount** | id, user_id (FK), bank_name, account_number, ifsc, account_holder, upi_id, is_default, verified, created_at | AddBankCard, BankList, GetBankList | High |
| **UpiAccount** | id, user_id (FK), upi_id, verified, is_default, created_at | AddUpi, AddFastUpi | High |
| **UsdtAddress** | id, user_id (FK), address, network (TRC20/ERC20), alias, is_default, verified, created_at | AddUSDT, RechargeUsdt | High |
| **Game** | id, code (wingo/k3/d5/trxwingo/...), name, type (lottery/instant), status (active/maintenance), config (json: odds, rules), min_bet, max_bet, draw_interval | AllGames, GetAllGameList, game-specific configs | High |
| **Bet** | id, user_id (FK), game_id (FK), issue_number, bet_content (json), amount, currency, odds, potential_win, status (pending/won/lost/cancelled), result (json), settled_at, created_at | GameBetting, MyGameRecord, GameStatis | High |
| **GameIssue** | id, game_id (FK), issue_number, status (open/closed/drawing), open_at, close_at, draw_at, result (json), hash | GameBetting, Get4DGameResult, Get5DOneEmerd | High |
| **Promotion** | id, type (commission/rebate/signin/first_recharge/invitation/turntable/jackpot), config (json: rates, tiers, rules), status, start_at, end_at | PromotionRule, MyCommission, ContinuousSignIn | High |
| **CommissionRecord** | id, user_id (FK), from_user_id (FK), level, amount, currency, type (direct/team), bet_id (FK), created_at | MyCommission, MyCommissionDetail, TeamReport | High |
| **VipLevel** | level, name, min_exp, max_exp, daily_rebate_rate, weekly_rebate_rate, monthly_rebate_rate, privileges (json) | Vip, GetAllVipLevelList, VipRebateDetails | High |
| **VipRecord** | id, user_id (FK), level, exp_gained, rebate_amount, date | VipRecordVsruleHistory | High |
| **StrongBox** | id, user_id (FK), principal, interest_rate, status (active/matured/withdrawn), start_at, mature_at, auto_renew | StrongBox, StrongBoxRecord | High |
| **Announcement** | id, title, content, type (banner/notification/force), target (all/vip/new), start_at, end_at, link_url | GetBannerList, AnnouncementDialog, NotifyCenterList | High |
| **AdminUser** | id, username, password_hash, role (super/finance/support/gameops), permissions (json), last_login_at | Admin panel inferred routes, error codes 34-38 | Medium |
| **KycAppeal** | id, user_id (FK), type (recharge/withdraw), order_id (FK), evidence (images), status (pending/approved/rejected), admin_note, reviewed_by, reviewed_at, created_at | C2CRechargeAppeal, C2CWithdrawAppeal, NotifyKycOtpModal | Medium |
| **PaymentChannel** | id, type (upi/bank/usdt/c2c), provider, config (json: merchant_id, keys, endpoints), status, limits (min/max/daily), priority | Recharge methods, Withdraw methods, Admin payment config | Medium |

---

## 7. Feature Matrix (replica/features.csv)

```csv
feature,area,priority,original,clone,notes
User registration (phone + OTP),auth,must,yes,no,
User login (phone/password + OTP),auth,must,yes,no,
Forget/reset password,auth,must,yes,no,
Google 2FA (enable/disable),auth,should,yes,no,
Multi-language (EN/HI/...),ux,should,yes,no,
Landing page with game preview,marketing,must,yes,no,
Main dashboard (balance + quick actions),core,must,yes,no,
Wallet overview (multi-currency),wallet,must,yes,no,
Deposit via UPI (QR + intent),wallet,must,yes,no,
Deposit via Bank Transfer (manual UTR),wallet,must,yes,no,
Deposit via USDT (TRC20/ERC20),wallet,must,yes,no,
Deposit via C2C (P2P),wallet,should,yes,no,
Deposit history & detail,wallet,must,yes,no,
Withdraw to Bank Account,wallet,must,yes,no,
Withdraw to UPI,wallet,must,yes,no,
Withdraw to USDT,wallet,must,yes,no,
Withdraw via C2C,wallet,should,yes,no,
Add/manage bank cards,wallet,must,yes,no,
Add/manage UPI IDs,wallet,must,yes,no,
Add/manage USDT addresses,wallet,must,yes,no,
Withdraw history & detail,wallet,must,yes,no,
Unified transaction history,wallet,must,yes,no,
Game: WinGo (number betting),games,must,yes,no,
Game: K3 (dice),games,must,yes,no,
Game: 5D (5-digit lottery),games,must,yes,no,
Game: TrxWinGo (TRX quick),games,should,yes,no,
Game: VideoWinGo (video lottery),games,could,yes,no,
Game: MotoRace (racing),games,could,yes,no,
Game: Bingo18, games,could,yes,no,
Game: 4D/5D lottery, games,should,yes,no,
Game: ChangLong, games,could,yes,no,
Bet placement & confirmation, games,must,yes,no,
Game result & settlement, games,must,yes,no,
My game records / bet history, games,must,yes,no,
Promotion: Referral commission (multi-level),promo,must,yes,no,
Promotion: Daily sign-in rewards,promo,must,yes,no,
Promotion: First recharge bonus,promo,should,yes,no,
Promotion: Recharge coupons,promo,should,yes,no,
Promotion: Team/Subordinate report,promo,should,yes,no,
Promotion: Rebate ratio config,promo,should,yes,no,
Promotion: Turntable / Lucky wheel,promo,could,yes,no,
Promotion: Super Jackpot,promo,could,yes,no,
VIP system (levels, exp, rebates),vip,must,yes,no,
VIP rebate claim (daily/weekly/monthly),vip,must,yes,no,
Strong Box (savings/interest product),vip,should,yes,no,
Notification center (system + promo),ux,should,yes,no,
Customer service (live chat),ux,should,yes,no,
Settings: change password,settings,must,yes,no,
Settings: bind/change phone,settings,must,yes,no,
Settings: bind/change email,settings,should,yes,no,
Settings: language selection,settings,should,yes,no,
App download page (Android/iOS),marketing,should,yes,no,
Maintenance mode,ops,must,yes,no,
Admin: Dashboard & stats,admin,must,yes,no,
Admin: User management (list, ban, edit),admin,must,yes,no,
Admin: Deposit management (approve/reject),admin,must,yes,no,
Admin: Withdrawal management (approve/reject),admin,must,yes,no,
Admin: Game config (odds, enable/disable),admin,must,yes,no,
Admin: Promotion config (commission, VIP, bonus),admin,must,yes,no,
Admin: Payment channel config (UPI, bank, USDT),admin,must,yes,no,
Admin: KYC/AML appeals review,admin,should,yes,no,
Admin: Announcement/banner management,admin,should,yes,no,
Admin: Role-based access (super/finance/support),admin,should,yes,no,
Real-time balance updates,tech,should,yes,no,WebSocket/polling
Push notifications,tech,could,yes,no,FCM/APNs
PWA support,tech,could,yes,no,
```

---

## 8. What Cannot Be Cloned (Skip Rows)

| Feature | Reason |
|---------|--------|
| Existing user database | Data ownership — must start fresh |
| Live game results from provider | Proprietary data feed — need own RNG or licensed feed |
| Payment gateway merchant accounts | Business contracts — integrate own Stripe/Razorpay/USDT |
| Tawk.to / LiveChat widget | Third-party service — use own or alternative |
| Facebook Pixel / GTM tracking | Third-party — implement own analytics |
| JPush / Push notification provider | Third-party — use FCM/OneSignal |
| ARB / proprietary crypto token | Licensed asset — design own token or use standard |
| Partner KYC providers (ARUPI) | Contracted service — build own or integrate alternative |
| Existing brand "VeerGame" | Trademark — must rebrand completely |
| Game algorithms/odds from provider | IP — design own provably fair RNG |

---

## 9. Size Estimate

| Metric | Count |
|--------|-------|
| Screens (user) | 42 |
| Screens (admin) | 8 |
| User Flows | 17 |
| Entities | 22 |
| API Endpoints | 100+ |
| Games | 9 |
| Payment Methods | 6+ |

**Size: L (a quarter)** — Full platform with 9 games, multi-currency wallet, 6+ payment methods, multi-level referral, VIP, admin panel. Hardest parts: real-time game settlement, payment gateway integration, admin approval workflows, provably fair RNG.

**Out of scope:** Licensed content, partner networks, proprietary tokens, third-party KYC providers.

**Next step:** `/replica-architect`