/* Admin Withdrawals Management Page - Build v4 Simple */
'use client';

import { useEffect, useState } from 'react';
import type { AdminWithdrawOrder } from '@/types/admin';

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any; label: string }> = {
  pending: { bg: 'bg-warning-base/10', text: 'text-warning-base', icon: 'Clock', label: 'Pending Review' },
  pending_review: { bg: 'bg-blue-500/10', text: 'text-blue-500', icon: 'Clock', label: 'Under Review' },
  approved: { bg: 'bg-success-base/10', text: 'text-success-base', icon: 'CheckCircle', label: 'Approved' },
  rejected: { bg: 'bg-danger-base/10', text: 'text-danger-base', icon: 'XCircle', label: 'Rejected' },
  processing: { bg: 'bg-purple-500/10', text: 'text-purple-500', icon: 'Clock', label: 'Processing' },
  completed: { bg: 'bg-green-500/10', text: 'text-green-500', icon: 'CheckCircle', label: 'Completed' },
  failed: { bg: 'bg-danger-base/10', text: 'text-danger-base', icon: 'XCircle', label: 'Failed' },
  cancelled: { bg: 'bg-text-tertiary/10', text: 'text-text-tertiary', icon: 'XCircle', label: 'Cancelled' },
};

const METHOD_ICONS: Record<string, any> = {
  bank: 'CreditCard',
  upi: 'Smartphone',
  usdt: 'Wallet',
  c2c: 'Wallet',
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

  useEffect(() => {
    // Simulate data fetch
    setLoading(false);
    setWithdrawals([]);
    setPagination({ page: 1, limit: 20, total: 0, totalPages: 0 });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Withdrawal Management</h1>
          <p className="text-text-tertiary mt-1">Review and approve/reject user withdrawals</p>
        </div>
      </div>
    </div>
  );
}