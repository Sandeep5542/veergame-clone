/* Admin KYC Appeals Management Page */

'use client';

import { useEffect, useState } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, AlertCircle, Eye, Image, Shield, Download, X } from 'lucide-react';
import { clsx } from 'clsx';
import type { AdminKycAppeal, PaginatedResponse } from '@/types/admin';

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any; label: string }> = {
  pending: { bg: 'bg-warning-base/10', text: 'text-warning-base', icon: Clock, label: 'Pending Review' },
  approved: { bg: 'bg-success-base/10', text: 'text-success-base', icon: CheckCircle, label: 'Approved' },
  rejected: { bg: 'bg-danger-base/10', text: 'text-danger-base', icon: XCircle, label: 'Rejected' },
};

const TYPE_LABELS: Record<string, string> = {
  recharge: 'Deposit Appeal',
  withdraw: 'Withdrawal Appeal',
};

export default function AdminKycPage() {
  const [appeals, setAppeals] = useState<AdminKycAppeal[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedAppeal, setSelectedAppeal] = useState<AdminKycAppeal | null>(null);
  const [modalAction, setModalAction] = useState<'approve' | 'reject' | null>(null);
  const [modalNote, setModalNote] = useState('');
  const [imageIndex, setImageIndex] = useState(0);

  const fetchAppeals = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/admin/kyc?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: PaginatedResponse<AdminKycAppeal> = await res.json();
      setAppeals(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppeals();
  }, [pagination.page, statusFilter]);

  const handleAction = async (appeal: AdminKycAppeal, action: 'approve' | 'reject') => {
    setSelectedAppeal(appeal);
    setModalAction(action);
    setModalNote('');
    setImageIndex(0);
  };

  const confirmAction = async () => {
    if (!selectedAppeal || !modalAction) return;

    setActionLoading(selectedAppeal.id);
    try {
      const res = await fetch(`/api/admin/kyc/${selectedAppeal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: modalAction, note: modalNote }),
      });
      if (!res.ok) throw new Error('Failed to process');
      fetchAppeals();
      closeModal();
    } catch (err) {
      console.error(err);
      alert(`Failed to ${modalAction} appeal`);
    } finally {
      setActionLoading(null);
    }
  };

  const closeModal = () => {
    setSelectedAppeal(null);
    setModalAction(null);
    setModalNote('');
    setImageIndex(0);
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return '—';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    const rupees = amount / 100;
    return '₹' + rupees.toLocaleString('en-IN');
  };

  if (loading && appeals.length === 0) {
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
          <h1 className="text-2xl font-bold text-text-primary">KYC Appeals</h1>
          <p className="text-text-tertiary mt-1">Review user-submitted evidence for deposits and withdrawals</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            className="input-md w-48"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Appeals Table */}
      <div className="bg-surface-base rounded-xl border border-border-default overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-elevated border-b border-border-default">
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">User</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Type</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Method</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Evidence</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Created</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-text-secondary pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {appeals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-text-tertiary">
                    No KYC appeals found
                  </td>
                </tr>
              ) : (
                appeals.map((appeal) => {
                  const statusCfg = STATUS_CONFIG[appeal.status] || STATUS_CONFIG.pending;
                  const StatusIcon = statusCfg.icon;
                  return (
                    <tr key={appeal.id} className="hover:bg-surface-elevated/50 transition-colors">
                      <td className="px-4 py-4">
                        <div>
                          <span className="font-medium text-text-primary">{appeal.user.phone}</span>
                          <div className="text-sm text-text-tertiary">
                            VIP Lv.{appeal.user.vipLevel} • KYC: {appeal.user.kycStatus}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-surface-elevated', appeal.type === 'recharge' ? 'text-green-500' : 'text-blue-500')}>
                          <Shield className="w-3 h-3" />
                          {TYPE_LABELS[appeal.type]}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-mono text-text-primary">
                        {formatCurrency(appeal.order.amount)}
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-text-secondary capitalize">{appeal.order.method}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', statusCfg.bg, statusCfg.text)}>
                          <StatusIcon className="w-3 h-3" />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-text-tertiary">
                          {appeal.evidenceImages.length} image{appeal.evidenceImages.length !== 1 ? 's' : ''}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-text-secondary">
                        {formatDate(appeal.createdAt)}
                      </td>
                      <td className="px-4 py-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-2">
                          {appeal.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleAction(appeal, 'approve')}
                                disabled={actionLoading === appeal.id}
                                className="btn-success px-3 py-1.5 text-sm"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleAction(appeal, 'reject')}
                                disabled={actionLoading === appeal.id}
                                className="btn-danger px-3 py-1.5 text-sm"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {appeal.status !== 'pending' && (
                            <>
                              <button
                                onClick={() => { setSelectedAppeal(appeal); setModalAction(null); setImageIndex(0); }}
                                className="btn-secondary px-3 py-1.5 text-sm"
                              >
                                View
                              </button>
                            </>
                          )}
                          {actionLoading === appeal.id && (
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

      {/* Detail Modal */}
      {selectedAppeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={closeModal}>
          <div className="bg-surface-base rounded-xl border border-border-default max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-border-default flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-primary">KYC Appeal Details</h2>
              <button onClick={closeModal} className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* User Info */}
              <div className="bg-surface-elevated rounded-xl p-4">
                <h3 className="font-semibold text-text-primary mb-3">User Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div><span className="text-text-tertiary">Phone:</span> <span className="font-medium ml-2">{selectedAppeal.user.phone}</span></div>
                  <div><span className="text-text-tertiary">VIP Level:</span> <span className="font-medium ml-2">Lv.{selectedAppeal.user.vipLevel}</span></div>
                  <div><span className="text-text-tertiary">KYC Status:</span> <span className="font-medium ml-2">{selectedAppeal.user.kycStatus}</span></div>
                </div>
              </div>

              {/* Order Info */}
              <div className="bg-surface-elevated rounded-xl p-4">
                <h3 className="font-semibold text-text-primary mb-3">Order Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div><span className="text-text-tertiary">Type:</span> <span className="font-medium ml-2">{TYPE_LABELS[selectedAppeal.type]}</span></div>
                  <div><span className="text-text-tertiary">Amount:</span> <span className="font-medium ml-2">{formatCurrency(selectedAppeal.order.amount)}</span></div>
                  <div><span className="text-text-tertiary">Method:</span> <span className="font-medium ml-2 capitalize">{selectedAppeal.order.method}</span></div>
                  <div><span className="text-text-tertiary">Order ID:</span> <span className="font-mono ml-2">{selectedAppeal.orderId}</span></div>
                </div>
              </div>

              {/* Evidence Images */}
              <div>
                <h3 className="font-semibold text-text-primary mb-3">Evidence Images ({selectedAppeal.evidenceImages.length})</h3>
                {selectedAppeal.evidenceImages.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {selectedAppeal.evidenceImages.map((img, idx) => (
                      <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-border-default bg-surface-elevated"
                        onClick={() => setImageIndex(idx)}
                      >
                        <img
                          src={img}
                          alt={`Evidence ${idx + 1}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        {idx === imageIndex && (
                          <div className="absolute inset-0 border-2 border-accent-base pointer-events-none" />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-text-tertiary">No evidence images provided</p>
                )}
              </div>

              {/* Admin Note */}
              {selectedAppeal.adminNote && (
                <div className="bg-warning-base/10 border border-warning-base/20 rounded-lg p-4">
                  <h4 className="font-medium text-warning-base mb-1">Admin Note</h4>
                  <p className="text-sm text-text-secondary">{selectedAppeal.adminNote}</p>
                  {selectedAppeal.reviewedAt && (
                    <p className="text-xs text-text-tertiary mt-1">Reviewed at: {formatDate(selectedAppeal.reviewedAt)}</p>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              {modalAction && (
                <div className="pt-4 border-t border-border-default">
                  <div className="flex justify-end gap-3">
                    <button onClick={() => { setModalAction(null); setModalNote(''); }} className="btn-secondary">
                      Cancel
                    </button>
                    <button
                      onClick={confirmAction}
                      disabled={actionLoading === selectedAppeal.id}
                      className={clsx(modalAction === 'approve' ? 'btn-success' : 'btn-danger')}
                    >
                      {actionLoading === selectedAppeal.id ? 'Processing...' : modalAction === 'approve' ? 'Approve' : 'Reject'}
                    </button>
                  </div>
                </div>
              )}

              {/* Note Input (when action selected) */}
              {!modalAction && selectedAppeal.status === 'pending' && (
                <div className="pt-4 border-t border-border-default">
                  <label className="block text-sm font-medium text-text-secondary mb-2">Admin Note</label>
                  <textarea
                    value={modalNote}
                    onChange={(e) => setModalNote(e.target.value)}
                    placeholder="Enter approval/rejection reason..."
                    rows={3}
                    className="input-md w-full"
                  />
                  <div className="flex justify-end gap-3 mt-3">
                    <button
                      onClick={() => handleAction(selectedAppeal, 'approve')}
                      className="btn-success"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleAction(selectedAppeal, 'reject')}
                      className="btn-danger"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Viewer */}
      {selectedAppeal && imageIndex >= 0 && selectedAppeal.evidenceImages[imageIndex] && modalAction === null && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/95" onClick={closeModal}>
          <div className="relative max-w-4xl max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <button
              onClick={closeModal}
              className="absolute -top-12 right-0 z-10 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <button
              onClick={() => setImageIndex(i => i > 0 ? i - 1 : selectedAppeal.evidenceImages.length - 1)}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white"
              disabled={imageIndex === 0}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <img
              src={selectedAppeal.evidenceImages[imageIndex]}
              alt={`Evidence ${imageIndex + 1}`}
              className="max-w-full max-h-[80vh] object-contain"
            />
            <button
              onClick={() => setImageIndex(i => i < selectedAppeal.evidenceImages.length - 1 ? i + 1 : 0)}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white"
              disabled={imageIndex === selectedAppeal.evidenceImages.length - 1}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm">
              {imageIndex + 1} / {selectedAppeal.evidenceImages.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}