/* VeerGame Clone — Landing Page */

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-12 text-center">
        <div className="max-w-md w-full">
          <div className="mb-8">
            <div className="w-24 h-24 mx-auto mb-6 bg-accent-gradient rounded-2xl flex items-center justify-center shadow-lg">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-text-primary mb-4">VeerGame Clone</h1>
            <p className="text-text-secondary text-lg mb-8">
              A modern gaming platform with wallet, real-time games, promotions, and admin panel.
              Built with Next.js 14, TypeScript, and Cloudflare.
            </p>
          </div>

          <div className="space-y-4">
            <Link href="/register">
              <Button size="lg" className="w-full" variant="primary">
                Get Started Free
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" className="w-full" variant="secondary">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-12 border-t border-border-default">
        <div className="max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-text-primary mb-8 text-center">Features</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: '🎮', title: '9 Games', desc: 'WinGo, K3, 5D, TrxWinGo & more' },
              { icon: '💰', title: 'Multi-Currency Wallet', desc: 'INR, USDT, ARB balances' },
              { icon: '💳', title: '6+ Payment Methods', desc: 'UPI, Bank, USDT, C2C, Cards' },
              { icon: '👑', title: 'VIP & Rebates', desc: '5 tiers with daily/weekly/monthly' },
              { icon: '🤝', title: 'Referral System', desc: 'Multi-level commission tracking' },
              { icon: '🔒', title: 'Admin Panel', desc: 'User, wallet, game & promo management' },
            ].map((feature, i) => (
              <div key={i} className="bg-surface-base rounded-xl p-6 border border-border-default">
                <div className="text-3xl mb-3">{feature.icon}</div>
                <h3 className="font-semibold text-text-primary mb-1">{feature.title}</h3>
                <p className="text-sm text-text-tertiary">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-8 text-center text-text-tertiary text-sm border-t border-border-default">
        <p>Built with Next.js 14 + TypeScript + Cloudflare</p>
        <p className="mt-2">Clean-room clone — no original code, assets, or IP used</p>
      </footer>
    </div>
  );
}