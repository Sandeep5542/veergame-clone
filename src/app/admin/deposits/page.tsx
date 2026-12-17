/* Admin Deposits Management Page */

'use client';

import { useEffect, useState } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, AlertCircle, MoreVertical, Eye, Download } from 'lucide-react';
import { clsx } from 'clsx';
import Link from 'next/link';
import type { AdminRechargeOrder, PaginatedResponse } from '@/types/admin';

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any; label: string }> = {
  pending: { bg: 'bg-warning-base/10', text: 'text-warning-base', icon: Clock, label: 'Pending' },
  paid: { bg: 'bg-blue-500/10', text: 'text-blue-500', icon: Clock, label: 'Paid (Awaiting Confirm)' },
  confirmed: { bg: 'bg-success-base/10', text: 'text-success-base', icon: CheckCircle, label: 'Confirmed' },
  failed: { bg: 'bg-danger-base/10', text: 'text-danger-base', icon: XCircle, label: 'Failed' },
  cancelled: { bg: 'bg-text-tertiary/10', text: 'text-text-tertiary', icon: XCircle, label: 'Cancelled' },
  expired: { bg: 'bg-text-tertiary/10', text: 'text-text-tertiary', icon: AlertCircle, label: 'Expired' },
};

const METHOD_COLORS: Record<string, string> = {
  upi: 'text-green-500',
  bank: 'text-blue-500',
  usdt: 'text-orange-500',
  c2c: 'text-purple-500',
  card: 'text-indigo-500',
  wallet: 'text-pink-500',
};

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState<AdminRechargeOrder[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedDeposit, setSelectedDeposit] = useState<AdminRechargeOrder | null>(null);
  const [modalAction, setModalAction] = useState<'approve' | 'reject' | null>(null);
  const [modalNote, setModalNote] = useState('');

  const fetchDeposits = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/admin/deposits?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: PaginatedResponse<AdminRechargeOrder> = await res.json();
      setDeposits(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeposits();
  }, [pagination.page, statusFilter]);

  const handleAction = async (deposit: AdminRechargeOrder, action: 'approve' | 'reject') => {
    setSelectedDeposit(deposit);
    setModalAction(action);
    setModalNote('');
  };

  const confirmAction = async () => {
    if (!selectedDeposit || !modalAction) return;

    setActionLoading(selectedDeposit.id);
    try {
      const res = await fetch(`/api/admin/deposits/${selectedDeposit.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: modalAction, note: modalNote }),
      });
      if (!res.ok) throw new Error('Failed to process');
      fetchDeposits();
      closeModal();
    } catch (err) {
      console.error(err);
      alert(`Failed to ${modalAction} deposit`);
    } finally {
      setActionLoading(null);
    }
  };

  const closeModal = () => {
    setSelectedDeposit(null);
    setModalAction(null);
    setModalNote('');
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return '—';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (paise: number, currency: string) => {
    if (currency === 'USDT') return (paise / 1e6).toFixed(2) + ' USDT';
    if (currency === 'ARB') return (paise / 1e8).toFixed(4) + ' ARB';
    const rupees = paise / 100;
    return '₹' + rupees.toLocaleString('en-IN');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard');
  };

  if (loading && deposits.length === 0) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-surface-base rounded-xl p-6 border border-border-default animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-surface-elevated rounded" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-surface-elevated rounded w-1/4" />
                <div className="h-3 bg-surface-elevated rounded w-1/2" />
              </div>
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
          <h1 className="text-2xl font-bold text-text-primary">Deposit Management</h1>
          <p className="text-text-tertiary mt-1">Review and approve/reject user deposits</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="input-md w-48"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid (Awaiting Confirm)</option>
            <option value="confirmed">Confirmed</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Deposits Table */}
      <div className="bg-surface-base rounded-xl border border-border-default overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-elevated border-b border-border-default">
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">User</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Method</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary hidden md:table-cell">UTR / Ref</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Created</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Expires</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-text-secondary pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-text-tertiary">
                    No deposits found
                  </td>
                </tr>
              ) : (
                deposits.map((deposit) => {
                  const statusCfg = STATUS_CONFIG[deposit.status] || STATUS_CONFIG.pending;
                  const StatusIcon = statusCfg.icon;
                  return (
                    <tr key={deposit.id} className="hover:bg-surface-elevated/50 transition-colors">
                      <td className="px-4 py-4">
                        <div>
                          <Link href={`/admin/users/${deposit.userId}`} className="font-medium text-text-primary hover:text-accent-base">
                            {deposit.user.phone}
                          </Link>
                          <div className="text-sm text-text-tertiary">
                            VIP Lv.{deposit.user.vipLevel} • {deposit.user.nickname}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-mono text-text-primary">
                        {formatCurrency(deposit.amount, deposit.currency)}
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-surface-elevated', METHOD_COLORS[deposit.method])}>
                          {deposit.method.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', statusCfg.bg, statusCfg.text)}>
                          <StatusIcon className="w-3 h-3" />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-text-tertiary font-mono hidden md:table-cell max-w-xs truncate">
                        {deposit.utr || deposit.referenceId.slice(0, 16) + '...'}
                      </td>
                      <td className="px-4 py-4 text-sm text-text-secondary">
                        {formatDate(deposit.createdAt)}
                      </td>
                      <td className="px-4 py-4 text-sm text-text-tertiary">
                        {formatDate(deposit.expiresAt)}
                        {deposit.expiresAt * 1000 < Date.now() && deposit.status === 'pending' && (
                          <span className="ml-1 text-danger-base">(Expired)</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-2">
                          {['pending', 'paid'].includes(deposit.status) && (
                            <>
                              <button
                                onClick={() => handleAction(deposit, 'approve')}
                                disabled={actionLoading === deposit.id}
                                className="btn-success px-3 py-1.5 text-sm"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleAction(deposit, 'reject')}
                                disabled={actionLoading === deposit.id}
                                className="btn-danger px-3 py-1.5 text-sm"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {deposit.status === 'confirmed' && (
                            <span className="text-success-base text-sm font-medium">✓ Approved</span>
                          )}
                          {['rejected', 'failed', 'cancelled', 'expired'].includes(deposit.status) && (
                            <span className="text-danger-base text-sm font-medium">✗ {deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1)}</span>
                          )}
                          {actionLoading === deposit.id && (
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

      {/* Action Modal */}
      {selectedDeposit && modalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={closeModal}>
          <div className="bg-surface-base rounded-xl border border-border-default max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-text-primary mb-4">
              {modalAction === 'approve' ? 'Approve' : 'Reject'} Deposit
            </h2>
            <div className="space-y-4 mb-6">
              <div className="bg-surface-elevated rounded-lg p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-text-tertiary">User:</span>
                  <span className="font-medium">{selectedDeposit.user.phone}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">Amount:</span>
                  <span className="font-bold text-text-primary">{formatCurrency(selectedDeposit.amount, selectedDeposit.currency)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">Method:</span>
                  <span className={clsx('font-medium', METHOD_COLORS[selectedDeposit.method])}>{selectedDeposit.method.toUpperCase()}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">UTR:</span>
                  <span className="font-mono text-text-secondary">{selectedDeposit.utr || 'Not provided'}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">Ref ID:</span>
                  <span className="font-mono text-text-secondary">{selectedDeposit.referenceId}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Admin Note (optional)</label>
                <textarea
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  placeholder={modalAction === 'approve' ? 'Approval notes...' : 'Rejection reason...'}
                  rows={3}
                  className="input-md w-full"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={closeModal} className="btn-secondary" disabled={actionLoading === selectedDeposit.id}>
                Cancel
              </button>
              <button
                onClick={confirmAction}
                disabled={actionLoading === selectedDeposit.id}
                className={clsx(modalAction === 'approve' ? 'btn-success' : 'btn-danger')}
              >
                {actionLoading === selectedDeposit.id ? 'Processing...' : modalAction === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}