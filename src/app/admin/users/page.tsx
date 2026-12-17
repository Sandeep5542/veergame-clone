/* Admin Users Management Page */

'use client';

import { useEffect, useState } from 'react';
import { Search, Filter, MoreVertical, Ban, UserCheck, Edit, Eye, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import Link from 'next/link';
import type { AdminUserDetail, PaginatedResponse } from '@/types/admin';

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const STATUS_BADGES: Record<string, { bg: string; text: string; dot: string }> = {
  active: { bg: 'bg-success-base/10', text: 'text-success-base', dot: 'bg-success-base' },
  banned: { bg: 'bg-danger-base/10', text: 'text-danger-base', dot: 'bg-danger-base' },
  pending_kyc: { bg: 'bg-warning-base/10', text: 'text-warning-base', dot: 'bg-warning-base' },
  frozen: { bg: 'bg-text-tertiary/10', text: 'text-text-tertiary', dot: 'bg-text-tertiary' },
};

const KYC_BADGES: Record<string, { bg: string; text: string }> = {
  none: { bg: 'bg-text-tertiary/10', text: 'text-text-tertiary' },
  pending: { bg: 'bg-warning-base/10', text: 'text-warning-base' },
  verified: { bg: 'bg-success-base/10', text: 'text-success-base' },
  rejected: { bg: 'bg-danger-base/10', text: 'text-danger-base' },
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserDetail[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUserDetail | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/admin/users?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: PaginatedResponse<AdminUserDetail> = await res.json();
      setUsers(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, search, statusFilter]);

  const handleStatusChange = async (userId: string, newStatus: string) => {
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update');
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert('Failed to update user status');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (paise: number) => {
    const rupees = paise / 100;
    return '₹' + rupees.toLocaleString('en-IN');
  };

  if (loading && users.length === 0) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-surface-base rounded-xl p-6 border border-border-default animate-pulse flex items-center gap-4">
            <div className="w-12 h-12 bg-surface-elevated rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-surface-elevated rounded w-1/4" />
              <div className="h-3 bg-surface-elevated rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">User Management</h1>
          <p className="text-text-tertiary mt-1">Manage platform users, status, and KYC</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <input
              type="text"
              placeholder="Search phone, email, invite code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
              className="input-md pl-10 pr-4 w-64"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="input-md w-40"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
            <option value="pending_kyc">Pending KYC</option>
            <option value="frozen">Frozen</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-surface-base rounded-xl border border-border-default overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-elevated border-b border-border-default">
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">User</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary hidden md:table-cell">Wallet</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary hidden lg:table-cell">Stats</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Status / KYC</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Last Login</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Joined</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-text-secondary pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-tertiary">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const statusBadge = STATUS_BADGES[user.status] || STATUS_BADGES.active;
                  const kycBadge = KYC_BADGES[user.kycStatus] || KYC_BADGES.none;
                  return (
                    <tr key={user.id} className="hover:bg-surface-elevated/50 transition-colors">
                      <td className="px-4 py-4">
                        <div>
                          <Link href={`/admin/users/${user.id}`} className="font-medium text-text-primary hover:text-accent-base">
                            {user.phone}
                          </Link>
                          <div className="flex items-center gap-2 mt-1 text-sm text-text-tertiary">
                            <span>ID: {user.id.slice(0, 8)}...</span>
                            {user.email && <span>• {user.email}</span>}
                            <span>• Invite: {user.inviteCode}</span>
                            {user.parentId && <span>• Referrer: {user.parentId.slice(0, 8)}...</span>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="text-text-tertiary">INR:</span>
                            <span className="font-mono text-text-primary">{formatCurrency(user.wallet?.inrBalance || 0)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-text-tertiary">USDT:</span>
                            <span className="font-mono text-text-primary">{(user.wallet?.usdtBalance || 0) / 1e6} USDT</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-text-tertiary">ARB:</span>
                            <span className="font-mono text-text-primary">{(user.wallet?.arbBalance || 0) / 1e8} ARB</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell text-sm text-text-secondary">
                        <div>Deposits: {formatCurrency(user.totalDeposits)}</div>
                        <div>Withdrawals: {formatCurrency(user.totalWithdrawals)}</div>
                        <div>Bets: {user.totalBets}</div>
                        <div>VIP: Lv.{user.vipLevel} ({user.vipExp.toLocaleString()} XP)</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          <span
                            className={clsx(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                              statusBadge.bg, statusBadge.text
                            )}
                          >
                            <span className={clsx('w-1.5 h-1.5 rounded-full', statusBadge.dot)} />
                            {user.status.charAt(0).toUpperCase() + user.status.slice(1).replace('_', ' ')}
                          </span>
                          <span
                            className={clsx(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                              kycBadge.bg, kycBadge.text
                            )}
                          >
                            KYC: {user.kycStatus.charAt(0).toUpperCase() + user.kycStatus.slice(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-text-secondary hidden sm:table-cell">
                        {formatDate(user.lastLoginAt)}
                      </td>
                      <td className="px-4 py-4 text-sm text-text-secondary">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/users/${user.id}`}
                            className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <select
                            value={user.status}
                            onChange={(e) => handleStatusChange(user.id, e.target.value)}
                            disabled={actionLoading === user.id}
                            className="px-2 py-1 text-xs border border-border-input rounded-lg bg-surface-base text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-base"
                          >
                            <option value="active">Active</option>
                            <option value="banned">Ban</option>
                            <option value="frozen">Freeze</option>
                            <option value="pending_kyc">Pending KYC</option>
                          </select>
                          {actionLoading === user.id && (
                            <div className="w-4 h-4 border-2 border-accent-base border-t-transparent rounded-full animate-spin" />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-4 border-t border-border-default flex items-center justify-between">
            <p className="text-sm text-text-tertiary">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                disabled={pagination.page === 1 || loading}
                className="btn-secondary px-3"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-text-secondary">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                disabled={pagination.page === pagination.totalPages || loading}
                className="btn-secondary px-3"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}