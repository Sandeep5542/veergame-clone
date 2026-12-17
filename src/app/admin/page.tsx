/* Admin Dashboard Page */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users, Wallet, TrendingUp, ArrowDown, Activity,
  Gamepad2, AlertTriangle, Clock, RefreshCw
} from 'lucide-react';
import { clsx } from 'clsx';
import type { AdminDashboardStats } from '@/types/admin';

interface DashboardStats extends AdminDashboardStats {}

function formatNumber(num: number): string {
  if (num >= 1e7) return (num / 1e7).toFixed(1) + 'Cr';
  if (num >= 1e5) return (num / 1e5).toFixed(1) + 'L';
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
  return num.toLocaleString();
}

function formatCurrency(paise: number): string {
  const rupees = paise / 100;
  if (rupees >= 1e7) return '₹' + (rupees / 1e7).toFixed(1) + 'Cr';
  if (rupees >= 1e5) return '₹' + (rupees / 1e5).toFixed(1) + 'L';
  if (rupees >= 1e3) return '₹' + (rupees / 1e3).toFixed(1) + 'K';
  return '₹' + rupees.toLocaleString();
}

function StatCard({ label, value, icon: Icon, color, bg, trend }: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bg: string;
  trend?: { value: number; label: string };
}) {
  return (
    <div className="bg-surface-base rounded-xl p-6 border border-border-default">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-tertiary font-medium">{label}</p>
          <p className="text-3xl font-bold text-text-primary mt-1">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2 text-sm">
              <span className={clsx('font-medium', trend.value >= 0 ? 'text-success-base' : 'text-danger-base')}>
                {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-text-tertiary">vs yesterday</span>
            </div>
          )}
        </div>
        <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center', bg)}>
          <Icon className={clsx('w-6 h-6', color)} />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/dashboard', {
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error('Failed to fetch');
      const data: AdminDashboardStats = await res.json();
      setStats(data);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard stats');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats) {
    const skeletonItems = Array.from({ length: 12 }).map((_, i) => (
      <div key={i} className="bg-surface-base rounded-xl p-6 border border-border-default animate-pulse">
        <div className="h-4 bg-surface-elevated rounded w-3/4 mb-4" />
        <div className="h-8 bg-surface-elevated rounded w-1/2" />
      </div>
    ));
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {skeletonItems}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-danger-base mx-auto mb-4" />
        <p className="text-text-secondary">{error}</p>
        <button onClick={fetchStats} className="btn-primary mt-4">Retry</button>
      </div>
    );
  }

  const data = stats!;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-text-tertiary mt-1">Overview of platform metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchStats}
            disabled={loading}
            className="btn-secondary"
          >
            <RefreshCw className={clsx('w-4 h-4 mr-2', loading && 'animate-spin')} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <StatCard
          label="Total Users"
          value={formatNumber(data.users.total)}
          icon={Users}
          color="text-blue-500"
          bg="bg-blue-500/10"
          trend={{ value: data.users.newToday, label: 'new today' }}
        />
        <StatCard
          label="Active Users"
          value={formatNumber(data.users.active)}
          icon={Activity}
          color="text-green-500"
          bg="bg-green-500/10"
        />
        <StatCard
          label="New Today"
          value={formatNumber(data.users.newToday)}
          icon={Users}
          color="text-purple-500"
          bg="bg-purple-500/10"
        />
        <StatCard
          label="Banned Users"
          value={formatNumber(data.users.banned)}
          icon={AlertTriangle}
          color="text-red-500"
          bg="bg-red-500/10"
        />

        <StatCard
          label="Total INR Balance"
          value={formatCurrency(data.wallet.totalInr)}
          icon={Wallet}
          color="text-yellow-500"
          bg="bg-yellow-500/10"
        />
        <StatCard
          label="Total USDT Balance"
          value={`${formatNumber(data.wallet.totalUsdt)} USDT`}
          icon={Wallet}
          color="text-green-500"
          bg="bg-green-500/10"
        />
        <StatCard
          label="Total ARB Balance"
          value={`${formatNumber(data.wallet.totalArb)} ARB`}
          icon={Wallet}
          color="text-purple-500"
          bg="bg-purple-500/10"
        />

        <StatCard
          label="Pending Deposits"
          value={formatNumber(data.deposits.pending)}
          icon={TrendingUp}
          color="text-orange-500"
          bg="bg-orange-500/10"
          trend={{ value: data.deposits.todayCount, label: 'today' }}
        />
        <StatCard
          label="Deposits Today"
          value={formatCurrency(data.deposits.todayAmount)}
          icon={TrendingUp}
          color="text-green-500"
          bg="bg-green-500/10"
        />
        <StatCard
          label="Pending Withdrawals"
          value={formatNumber(data.withdrawals.pending)}
          icon={ArrowDown}
          color="text-red-500"
          bg="bg-red-500/10"
        />
        <StatCard
          label="Withdrawals Today"
          value={formatCurrency(data.withdrawals.todayAmount)}
          icon={ArrowDown}
          color="text-blue-500"
          bg="bg-blue-500/10"
        />

        <StatCard
          label="Bets Today"
          value={formatNumber(data.bets.todayCount)}
          icon={Gamepad2}
          color="text-indigo-500"
          bg="bg-indigo-500/10"
        />
        <StatCard
          label="Volume Today"
          value={formatCurrency(data.bets.todayVolume)}
          icon={Gamepad2}
          color="text-pink-500"
          bg="bg-pink-500/10"
        />
        <StatCard
          label="Pending Settlement"
          value={formatNumber(data.bets.pendingSettlement)}
          icon={Clock}
          color="text-amber-500"
          bg="bg-amber-500/10"
        />
        <StatCard
          label="Active Games"
          value={data.games.active}
          icon={Gamepad2}
          color="text-teal-500"
          bg="bg-teal-500/10"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/admin/users" className="btn-secondary w-full justify-center">
          <Users className="w-4 h-4 mr-2" /> Manage Users
        </Link>
        <Link href="/admin/deposits" className="btn-secondary w-full justify-center">
          <TrendingUp className="w-4 h-4 mr-2" /> Review Deposits
        </Link>
        <Link href="/admin/withdrawals" className="btn-secondary w-full justify-center">
          <ArrowDown className="w-4 h-4 mr-2" /> Review Withdrawals
        </Link>
        <Link href="/admin/games" className="btn-secondary w-full justify-center">
          <Gamepad2 className="w-4 h-4 mr-2" /> Configure Games
        </Link>
      </div>
    </div>
  );
}