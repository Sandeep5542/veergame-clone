/* Main Dashboard Page */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Wallet, Gamepad2, Users, Crown, PiggyBank, Bell, Settings, LogOut, Menu, X, ChevronDown, Copy, Check } from 'lucide-react';
import { clsx } from 'clsx';

interface UserProfile {
  id: string;
  phone: string;
  email: string | null;
  inviteCode: string;
  vipLevel: number;
  vipExp: number;
  status: string;
  kycStatus: string;
}

interface Wallet {
  inrBalance: number;
  usdtBalance: number;
  arbBalance: number;
}

const games = [
  { code: 'wingo', name: 'WinGo', type: 'Lottery', color: 'bg-green-500', icon: '🎯' },
  { code: 'k3', name: 'K3', type: 'Dice', color: 'bg-blue-500', icon: '🎲' },
  { code: 'd5', name: '5D', type: 'Lottery', color: 'bg-purple-500', icon: '🔢' },
  { code: 'trxwingo', name: 'TrxWinGo', type: 'Instant', color: 'bg-orange-500', icon: '⚡' },
  { code: 'videowingo', name: 'VideoWinGo', type: 'Lottery', color: 'bg-pink-500', icon: '📹', disabled: true },
  { code: 'motorace', name: 'MotoRace', type: 'Racing', color: 'bg-red-500', icon: '🏍️', disabled: true },
  { code: 'bingo18', name: 'Bingo18', type: 'Bingo', color: 'bg-yellow-500', icon: '🎱', disabled: true },
  { code: '4d', name: '4D', type: 'Lottery', color: 'bg-indigo-500', icon: '🎰' },
  { code: '5d', name: '5D Classic', type: 'Lottery', color: 'bg-teal-500', icon: '🎰' },
];

export default function MainDashboard() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/user/profile');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setUser(data.user);
      setWallet(data.wallet);
    } catch (err) {
      console.error(err);
      window.location.href = '/login';
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setShowInvite(true);
    setTimeout(() => setShowInvite(false), 2000);
  };

  const formatCurrency = (paise: number, currency: string = 'INR') => {
    if (currency === 'USDT') return (paise / 1e6).toFixed(2) + ' USDT';
    if (currency === 'ARB') return (paise / 1e8).toFixed(4) + ' ARB';
    const rupees = paise / 100;
    return '₹' + rupees.toLocaleString('en-IN');
  };

  const vipLevels = [
    { level: 0, name: 'No VIP', color: 'text-text-tertiary', bg: 'bg-text-tertiary/10' },
    { level: 1, name: 'Bronze', color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { level: 2, name: 'Silver', color: 'text-gray-400', bg: 'bg-gray-400/10' },
    { level: 3, name: 'Gold', color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { level: 4, name: 'Platinum', color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    { level: 5, name: 'Diamond', color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  const currentVip = vipLevels[user?.vipLevel || 0];
  const nextVip = vipLevels[(user?.vipLevel || 0) + 1];

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-accent-base border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-surface-base border-b border-border-default z-40 flex items-center justify-between px-4">
        <button onClick={() => setMobileMenuOpen(true)} className="p-2 rounded-lg hover:bg-surface-elevated">
          <Menu className="w-6 h-6 text-text-primary" />
        </button>
        <div className="flex-1 text-center">
          <h1 className="font-semibold text-text-primary">Dashboard</h1>
        </div>
        <div className="w-10" />
      </header>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-surface-base border-r border-border-default">
            <div className="p-4 border-b border-border-default flex items-center justify-between">
              <h2 className="font-semibold text-text-primary">Menu</h2>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg hover:bg-surface-elevated">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 space-y-2">
              <Link href="/wallet" className="block px-3 py-2 rounded-lg hover:bg-surface-elevated text-text-primary" onClick={() => setMobileMenuOpen(false)}>Wallet</Link>
              <Link href="/main" className="block px-3 py-2 rounded-lg hover:bg-surface-elevated text-text-primary" onClick={() => setMobileMenuOpen(false)}>Games</Link>
              <Link href="/promotion" className="block px-3 py-2 rounded-lg hover:bg-surface-elevated text-text-primary" onClick={() => setMobileMenuOpen(false)}>Promotions</Link>
              <Link href="/vip" className="block px-3 py-2 rounded-lg hover:bg-surface-elevated text-text-primary" onClick={() => setMobileMenuOpen(false)}>VIP</Link>
              <Link href="/main/StrongBox" className="block px-3 py-2 rounded-lg hover:bg-surface-elevated text-text-primary" onClick={() => setMobileMenuOpen(false)}>Strong Box</Link>
              <Link href="/main/SettingCenter" className="block px-3 py-2 rounded-lg hover:bg-surface-elevated text-text-primary" onClick={() => setMobileMenuOpen(false)}>Settings</Link>
            </nav>
          </div>
        </div>
      )}

      {/* Desktop Layout */}
      <div className="flex flex-1 lg:pt-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col fixed lg:static inset-y-0 left-0 w-64 bg-surface-base border-r border-border-default z-30">
          <div className="p-4 border-b border-border-default">
            <Link href="/main" className="flex items-center gap-3 font-bold text-lg text-accent-base">
              <div className="w-10 h-10 bg-accent-gradient rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122" />
                </svg>
              </div>
              <span>VeerGame</span>
            </Link>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            <Link href="/wallet" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-elevated text-text-primary">
              <Wallet className="w-5 h-5" />
              <span>Wallet</span>
            </Link>
            <Link href="/main" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-elevated text-text-primary">
              <Gamepad2 className="w-5 h-5" />
              <span>Games</span>
            </Link>
            <Link href="/promotion" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-elevated text-text-primary">
              <Users className="w-5 h-5" />
              <span>Promotions</span>
            </Link>
            <Link href="/vip" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-elevated text-text-primary">
              <Crown className="w-5 h-5" />
              <span>VIP Center</span>
            </Link>
            <Link href="/main/StrongBox" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-elevated text-text-primary">
              <PiggyBank className="w-5 h-5" />
              <span>Strong Box</span>
            </Link>
            <Link href="/main/SettingCenter" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-elevated text-text-primary">
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </Link>
          </nav>

          <div className="p-4 border-t border-border-default">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="w-8 h-8 bg-accent-subtle rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-accent-base" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-text-primary truncate">{user.phone}</p>
                <p className="text-xs text-text-tertiary">ID: {user.id.slice(0, 8)}...</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-0 min-w-0 pt-14 lg:pt-0">
          <div className="p-4 lg:p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-text-primary">Dashboard</h1>
                <p className="text-text-tertiary text-sm">Welcome back, {user.phone}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/main/SettingCenter" className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                  <Settings className="w-5 h-5" />
                </Link>
                <Link href="/main/Notification" className="relative p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger-base text-white text-xs rounded-full flex items-center justify-center">3</span>
                </Link>
              </div>
            </div>

            {/* Wallet Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link href="/wallet" className="bg-surface-base rounded-xl p-5 border border-border-default hover:border-accent-base/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-tertiary">INR Balance</p>
                    <p className="text-2xl font-bold text-text-primary mt-1">{formatCurrency(wallet?.inrBalance || 0)}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-green-500" />
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Link href="/wallet/Recharge" className="btn-primary flex-1 text-center text-sm">Deposit</Link>
                  <Link href="/wallet/Withdraw" className="btn-secondary flex-1 text-center text-sm">Withdraw</Link>
                </div>
              </Link>
              <Link href="/wallet" className="bg-surface-base rounded-xl p-5 border border-border-default hover:border-accent-base/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-tertiary">USDT Balance</p>
                    <p className="text-xl font-bold text-text-primary mt-1">{formatCurrency(wallet?.usdtBalance || 0, 'USDT')}</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-orange-500" />
                  </div>
                </div>
              </Link>
              <Link href="/wallet" className="bg-surface-base rounded-xl p-5 border border-border-default hover:border-accent-base/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-tertiary">ARB Balance</p>
                    <p className="text-xl font-bold text-text-primary mt-1">{formatCurrency(wallet?.arbBalance || 0, 'ARB')}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-purple-500" />
                  </div>
                </div>
              </Link>
            </div>

            {/* VIP Progress */}
            <div className="bg-surface-base rounded-xl border border-border-default p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', currentVip.bg)}>
                    <Crown className={clsx('w-5 h-5', currentVip.color)} />
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary">VIP Level {user.vipLevel}</p>
                    <p className="text-sm text-text-tertiary">{currentVip.name}</p>
                  </div>
                </div>
                {nextVip && (
                  <Link href="/vip" className="btn-secondary text-sm">
                    <Crown className="w-4 h-4 mr-1" /> Upgrade
                  </Link>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-text-tertiary">Experience</span>
                  <span className="font-mono text-text-primary">{user.vipExp.toLocaleString()} / {nextVip ? vipLevels[user.vipLevel + 1]?.minExp?.toLocaleString() || 'MAX' : 'MAX'}</span>
                </div>
                <div className="h-2 bg-surface-elevated rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent-gradient rounded-full transition-all duration-500"
                    style={{ width: nextVip ? `${(user.vipExp / vipLevels[user.vipLevel + 1].minExp) * 100}%` : '100%' }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link href="/wallet/Recharge" className="btn-secondary flex flex-col items-center gap-2 py-4">
                <Wallet className="w-6 h-6" />
                <span className="text-sm">Deposit</span>
              </Link>
              <Link href="/wallet/Withdraw" className="btn-secondary flex flex-col items-center gap-2 py-4">
                <Wallet className="w-6 h-6" />
                <span className="text-sm">Withdraw</span>
              </Link>
              <Link href="/promotion" className="btn-secondary flex flex-col items-center gap-2 py-4">
                <Users className="w-6 h-6" />
                <span className="text-sm">Referral</span>
              </Link>
              <Link href="/vip" className="btn-secondary flex flex-col items-center gap-2 py-4">
                <Crown className="w-6 h-6" />
                <span className="text-sm">VIP</span>
              </Link>
            </div>

            {/* Games Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary">Games</h2>
                <Link href="/main" className="text-sm text-accent-base hover:underline">View All</Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {games.slice(0, 6).map((game) => (
                  <Link
                    key={game.code}
                    href={`/saasLottery/${game.code}`}
                    className={clsx(
                      'bg-surface-base rounded-xl border border-border-default p-4 text-center hover:border-accent-base/50 transition-colors',
                      game.disabled && 'opacity-50 pointer-events-none'
                    )}
                  >
                    <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 text-2xl', game.color + '/10')}>
                      {game.icon}
                    </div>
                    <p className="font-medium text-text-primary text-sm">{game.name}</p>
                    <p className="text-xs text-text-tertiary">{game.type}</p>
                    {game.disabled && (
                      <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-warning-base/10 text-warning-base rounded-full">
                        Maintenance
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>

            {/* Invite Code Toast */}
            {showInvite && (
              <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
                <div className="bg-success-base text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg">
                  <CheckCircle className="w-4 h-4" />
                  <span>Invite code copied!</span>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}