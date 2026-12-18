/* Admin Withdrawals Management Page */

'use client';

import { useEffect, useState } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, AlertCircle, MoreVertical, Eye, Download, CreditCard, Smartphone, Wallet } from 'lucide-react';
import { clsx } from 'clsx';
import type { AdminWithdrawOrder, PaginatedResponse } from '@/types/admin';

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any; label: string }> = {
  pending: { bg: 'bg-warning-base/10', text: 'text-warning-base', icon: Clock, label: 'Pending Review' },
  pending_review: { bg: 'bg-blue-500/10', text: 'text-blue-500', icon: Clock, label: 'Under Review' },
  approved: { bg: 'bg-success-base/10', text: 'text-success-base', icon: CheckCircle, label: 'Approved' },
  rejected: { bg: 'bg-danger-base/10', text: 'text-danger-base', icon: XCircle, label: 'Rejected' },
  processing: { bg: 'bg-purple-500/10', text: 'text-purple-500', icon: Clock, label: 'Processing' },
  completed: { bg: 'bg-green-500/10', text: 'text-green-500', icon: CheckCircle, label: 'Completed' },
  failed: { bg: 'bg-danger-base/10', text: 'text-danger-base', icon: XCircle, label: 'Failed' },
  cancelled: { bg: 'bg-text-tertiary/10', text: 'text-text-tertiary', icon: XCircle, label: 'Cancelled' },
};

const METHOD_ICONS: Record<string, any> = {
  bank: CreditCard,
  upi: Smartphone,
  usdt: Wallet,
  c2c: Wallet,
};

const METHOD_COLORS: Record<string, string> = {
  bank: 'text-blue-500',
  upi: 'text-green-500',
  usdt: 'text-orange-500',
  c2c: 'text-purple-500',
};

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawOrder[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<AdminWithdrawOrder | null>(null);
  const [modalAction, setModalAction] = useState<'approve' | 'reject' | null>(null);
  const [modalNote, setModalNote] = useState('');

  const fetchWithdrawals = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      if (statusFilter) params.set('status', statusFilter);
      if (currencyFilter) params.set('currency', currencyFilter);

      const res = await fetch(`/api/admin/withdrawals?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: PaginatedResponse<AdminWithdrawOrder> = await res.json();
      setWithdrawals(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, [pagination.page, statusFilter, currencyFilter]);

  const handleAction = async (withdrawal: AdminWithdrawOrder, action: 'approve' | 'reject') => {
    setSelectedWithdrawal(withdrawal);
    setModalAction(action);
    setModalNote('');
  };

  const confirmAction = async () => {
    if (!selectedWithdrawal || !modalAction) return;

    setActionLoading(selectedWithdrawal.id);
    try {
      const res = await fetch(`/api/admin/withdrawals/${selectedWithdrawal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: modalAction, note: modalNote }),
      });
      if (!res.ok) throw new Error('Failed to process');
      fetchWithdrawals();
      closeModal();
    } catch (err) {
      console.error(err);
      alert(`Failed to ${modalAction} withdrawal`);
    } finally {
      setActionLoading(null);
    }
  };

  const closeModal = () => {
    setSelectedWithdrawal(null);
    setModalAction(null);
    setModalNote('');
  };

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return '—';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number, currency: string) => {
    if (currency === 'USDT') return (amount / 1e6).toFixed(2) + ' USDT';
    if (currency === 'ARB') return (amount / 1e8).toFixed(4) + ' ARB';
    const rupees = amount / 100;
    return '₹' + rupees.toLocaleString('en-IN');
  };

  const getAccountDisplay = (method: string, details: any) => {
    switch (method) {
      case 'bank':
        return `${details.bankName || 'Bank'} • ${details.accountNumber ? '****' + details.accountNumber.slice(-4) : 'N/A'}`;
      case 'upi':
        return details.upiId || 'UPI ID not set';
      case 'usdt':
        return `${details.network || 'USDT'} • ${details.address ? details.address.slice(0, 10) + '...' : 'N/A'}`;
      case 'c2c':
        return details.counterpartyName || 'C2C';
      default:
        return 'N/A';
    }
  };

  if (loading && withdrawals.length === 0) {
    return (
      <div className="space-y-4">
        <div className="bg-surface-base rounded-xl p-6 border border-border-default animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-surface-elevated rounded" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-surface-elevated rounded w-1/4" />
              <div className="h-3 bg-surface-elevated rounded w-1/2" />
            </div>
          </div>
        </div>
        <div className="bg-surface-base rounded-xl p-6 border border-border-default animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-surface-elevated rounded" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-surface-elevated rounded w-1/4" />
              <div className="h-3 bg-surface-elevated rounded w-1/2" />
            </div>
          </div>
        </div>
        <div className="bg-surface-base rounded-xl p-6 border border-border-default animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-surface-elevated rounded" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-surface-elevated rounded w-1/4" />
              <div className="h-3 bg-surface-elevated rounded w-1/2" />
            </div>
          </div>
        </div>
        <div className="bg-surface-base rounded-xl p-6 border border-border-default animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-surface-elevated rounded" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-surface-elevated rounded w-1/4" />
              <div className="h-3 bg-surface-elevated rounded w-1/2" />
            </div>
          </div>
        </div>
        <div className="bg-surface-base rounded-xl p-6 border border-border-default animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-surface-elevated rounded" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-surface-elevated rounded w-1/4" />
              <div className="h-3 bg-surface-elevated rounded w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Withdrawal Management</h1>
          <p className="text-text-tertiary mt-1">Review and approve/reject user withdrawals</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="input-md w-48"
          >
            <option value="">All Status</option>
            <option value="pending">Pending Review</option>
            <option value="pending_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={currencyFilter}
            onChange={(e) => { setCurrencyFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="input-md w-36"
          >
            <option value="">All Currency</option>
            <option value="INR">INR</option>
            <option value="USDT">USDT</option>
            <option value="ARB">ARB</option>
          </select>
        </div>
      </div>

      {/* Withdrawals Table */}
      <div className="bg-surface-base rounded-xl border border-border-default overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-elevated border-b border-border-default">
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">User</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Method</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary hidden md:table-cell">Account</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Fee / Net</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Created</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-text-secondary pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-text-tertiary">
                    No withdrawals found
                  </td>
                </tr>
              ) : (
                withdrawals.map((w) => {
                  const statusCfg = STATUS_CONFIG[w.status] || STATUS_CONFIG.pending;
                  const StatusIcon = statusCfg.icon;
                  const MethodIcon = METHOD_ICONS[w.method] || Wallet;
                  return (
                    <tr key={w.id} className="hover:bg-surface-elevated/50 transition-colors">
                      <td className="px-4 py-4">
                        <div>
                          <span className="font-medium text-text-primary">{w.user.phone}</span>
                          <div className="flex items-center gap-2 mt-1 text-sm text-text-tertiary">
                            <span>VIP Lv.{w.user.vipLevel}</span>
                            <span className={clsx('px-1.5 py-0.5 rounded text-xs', w.user.kycStatus === 'verified' ? 'bg-success-base/10 text-success-base' : 'bg-warning-base/10 text-warning-base')}>
                              KYC: {w.user.kycStatus}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-mono text-text-primary">
                        {formatCurrency(w.amount, w.currency)}
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-surface-elevated', METHOD_COLORS[w.method])}>
                          <MethodIcon className="w-3 h-3" />
                          {w.method.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', statusCfg.bg, statusCfg.text)}>
                          <StatusIcon className="w-3 h-3" />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-text-tertiary hidden md:table-cell max-w-xs truncate">
                        {getAccountDisplay(w.method, w.accountDetails)}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <div className="text-text-tertiary">Fee: {formatCurrency(w.fee, w.currency)}</div>
                        <div className="font-medium text-text-primary">Net: {formatCurrency(w.actualAmount, w.currency)}</div>
                      </td>
                      <td className="px-4 py-4 text-sm text-text-secondary">
                        {formatDate(w.createdAt)}
                      </td>
                      <td className="px-4 py-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-2">
                          {['pending', 'pending_review'].includes(w.status) && (
                            <>
                              <button
                                onClick={() => handleAction(w, 'approve')}
                                disabled={actionLoading === w.id}
                                className="btn-success px-3 py-1.5 text-sm"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleAction(w, 'reject')}
                                disabled={actionLoading === w.id}
                                className="btn-danger px-3 py-1.5 text-sm"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {w.status === 'approved' && (
                            <span className="text-success-base text-sm font-medium">✓ Approved</span>
                          )}
                          {w.status === 'processing' && (
                            <span className="text-purple-500 text-sm font-medium">⚙ Processing</span>
                          )}
                          {w.status === 'completed' && (
                            <span className="text-green-500 text-sm font-medium">✓ Completed</span>
                          )}
                          {['rejected', 'failed', 'cancelled'].includes(w.status) && (
                            <span className="text-danger-base text-sm font-medium">✗ {w.status.charAt(0).toUpperCase() + w.status.slice(1)}</span>
                          )}
                          {actionLoading === w.id && (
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
      {selectedWithdrawal && modalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={closeModal}>
          <div className="bg-surface-base rounded-xl border border-border-default max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-text-primary mb-4">
              {modalAction === 'approve' ? 'Approve' : 'Reject'} Withdrawal
            </h2>
            <div className="space-y-4 mb-6">
              <div className="bg-surface-elevated rounded-lg p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-text-tertiary">User:</span>
                  <span className="font-medium">{selectedWithdrawal.user.phone}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">Amount:</span>
                  <span className="font-bold text-text-primary">{formatCurrency(selectedWithdrawal.amount, selectedWithdrawal.currency)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">Fee:</span>
                  <span className="font-medium">{formatCurrency(selectedWithdrawal.fee, selectedWithdrawal.currency)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">Net Amount:</span>
                  <span className="font-bold text-text-primary">{formatCurrency(selectedWithdrawal.actualAmount, selectedWithdrawal.currency)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">Method:</span>
                  <span className={clsx('font-medium', METHOD_COLORS[selectedWithdrawal.method])}>
                    {METHOD_ICONS[selectedWithdrawal.method] && <METHOD_ICONS[selectedWithdrawal.method] className="w-3 h-3 inline mr-1" />}
                    {selectedWithdrawal.method.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">Account:</span>
                  <span className="font-mono text-text-secondary truncate max-w-[150px]">{getAccountDisplay(selectedWithdrawal.method, selectedWithdrawal.accountDetails)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-text-tertiary">KYC Status:</span>
                  <span className={clsx('font-medium', selectedWithdrawal.user.kycStatus === 'verified' ? 'text-success-base' : 'text-warning-base')}>
                    {selectedWithdrawal.user.kycStatus}
                  </span>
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
              <button onClick={closeModal} className="btn-secondary" disabled={actionLoading === selectedWithdrawal.id}>
                Cancel
              </button>
              <button
                onClick={confirmAction}
                disabled={actionLoading === selectedWithdrawal.id}
                className={clsx(modalAction === 'approve' ? 'btn-success' : 'btn-danger')}
              >
                {actionLoading === selectedWithdrawal.id ? 'Processing...' : modalAction === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}