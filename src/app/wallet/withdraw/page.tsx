/* Wallet Withdrawal Page — Reads Payment Methods from Admin Config */

'use client';

import { useEffect, useState } from 'react';
import { Banknote, Smartphone, Wallet, AlertCircle, Loader2, X, Copy, Check, CreditCard, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';

interface PaymentChannel {
  id: string;
  type: string;
  provider: string;
  name: string;
  config: Record<string, unknown>;
  status: boolean;
  limits: { min: number; max: number; daily: number };
  priority: number;
}

interface WithdrawOrder {
  id: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  accountDetails: Record<string, unknown>;
  fee: number;
  actualAmount: number;
  expiresAt: number;
}

interface UserAccount {
  id: string;
  type: 'bank' | 'upi' | 'usdt';
  // Bank
  bankName?: string;
  accountNumber?: string;
  ifsc?: string;
  accountHolder?: string;
  // UPI
  upiId?: string;
  // USDT
  address?: string;
  network?: string;
  isDefault: boolean;
  verified: boolean;
}

export default function WithdrawPage() {
  const [channels, setChannels] = useState<PaymentChannel[]>([]);
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<PaymentChannel | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<UserAccount | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [order, setOrder] = useState<WithdrawOrder | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [newAccountForm, setNewAccountForm] = useState<Partial<UserAccount>>({ type: 'bank' });

  const quickAmounts = [100, 500, 1000, 2000, 5000, 10000];

  const fetchChannels = async () => {
    try {
      const res = await fetch('/api/wallet/withdraw/channels');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json() as { channels: PaymentChannel[] };
      setChannels(data.channels.filter((c: PaymentChannel) => c.status));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUserAccounts = async () => {
    try {
      const res = await fetch('/api/user/accounts');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json() as { accounts: UserAccount[] };
      setUserAccounts(data.accounts || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchChannels();
    fetchUserAccounts();
  }, []);

  const createOrder = async () => {
    if (!selectedChannel || !selectedAccount) return;
    const amt = parseInt(amount);
    if (!amt || amt < selectedChannel.limits.min || amt > selectedChannel.limits.max) {
      setError(`Amount must be between ₹${selectedChannel.limits.min / 100} and ₹${selectedChannel.limits.max / 100}`);
      return;
    }

    setCreating(true);
    setError('');
    try {
      const res = await fetch('/api/wallet/withdraw/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amt,
          method: selectedChannel.type,
          channelId: selectedChannel.id,
          accountId: selectedAccount.id
        }),
      });
      const data = await res.json() as { order: WithdrawOrder; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to create order');
      setOrder(data.order);
      setSuccess('Withdrawal request submitted! Awaiting admin review.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const addAccount = async () => {
    try {
      const res = await fetch('/api/user/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAccountForm),
      });
      const data = await res.json() as { account: UserAccount; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to add account');
      setShowAddAccount(false);
      setNewAccountForm({ type: 'bank' });
      fetchUserAccounts();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copied!`);
  };

  const formatCurrency = (paise: number) => '₹' + (paise / 100).toLocaleString('en-IN');

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'upi': return <Smartphone className="w-6 h-6 text-green-500" />;
      case 'bank': return <CreditCard className="w-6 h-6 text-blue-500" />;
      case 'usdt': return <Wallet className="w-6 h-6 text-orange-500" />;
      default: return <Wallet className="w-6 h-6" />;
    }
  };

  const getAccountDisplay = (account: UserAccount) => {
    switch (account.type) {
      case 'bank':
        return `${account.bankName} • ${account.accountNumber?.slice(-4)}`;
      case 'upi':
        return `${account.upiId}`;
      case 'usdt':
        return `${account.address?.slice(0, 10)}... (${account.network})`;
      default:
        return 'Unknown';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-accent-base border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary">Loading payment methods...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-surface-base border-b border-border-default">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-text-primary">Withdraw</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6 pb-24">
        {/* Alerts */}
        {error && (
          <div className="bg-danger-base/10 border border-danger-base/20 rounded-lg p-3 flex items-center gap-2 text-danger-base text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="bg-success-base/10 border border-success-base/20 rounded-lg p-3 flex items-center gap-2 text-success-base text-sm">
            <Check className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Amount Input */}
        <div className="bg-surface-base rounded-xl border border-border-default p-5">
          <label className="block text-sm font-medium text-text-secondary mb-3">Amount (INR)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary text-xl font-medium">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); }}
              placeholder="Enter amount"
              className="input-lg pl-8 pr-4 w-full text-2xl font-medium text-center"
              min={100}
              disabled={creating}
            />
          </div>

          {/* Quick Amounts */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            {quickAmounts.map((amt) => (
              <button
                key={amt}
                onClick={() => { setAmount(amt.toString()); }}
                className={clsx(
                  'py-2 rounded-lg text-sm font-medium transition-colors',
                  'bg-surface-elevated text-text-primary hover:bg-accent-subtle'
                )}
              >
                {formatCurrency(amt)}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Methods */}
        <div>
          <h2 className="text-sm font-semibold text-text-secondary mb-3">Choose Withdrawal Method</h2>
          {channels.length === 0 ? (
            <div className="bg-surface-base rounded-xl border border-border-default p-6 text-center">
              <AlertCircle className="w-10 h-10 text-warning-base mx-auto mb-3" />
              <p className="text-text-secondary">No withdrawal methods available</p>
              <p className="text-text-tertiary text-sm mt-1">Admin needs to configure payment channels</p>
            </div>
          ) : (
            <div className="space-y-3">
              {channels
                .sort((a, b) => a.priority - b.priority)
                .map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => {
                      setSelectedChannel(channel);
                      setOrder(null);
                      setSuccess('');
                      setError('');
                      setSelectedAccount(null);
                    }}
                    className={clsx(
                      'w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all',
                      selectedChannel?.id === channel.id
                        ? 'border-accent-base bg-accent-subtle'
                        : 'border-border-default bg-surface-base hover:border-accent-base/50'
                    )}
                  >
                    <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center', selectedChannel?.id === channel.id ? 'bg-accent-base' : 'bg-surface-elevated')}>
                      {getChannelIcon(channel.type)}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-text-primary">{channel.name}</p>
                      <p className="text-xs text-text-tertiary">
                        {channel.provider} • Min: {formatCurrency(channel.limits.min)} • Max: {formatCurrency(channel.limits.max)}
                      </p>
                    </div>
                    {selectedChannel?.id === channel.id && (
                      <Check className="w-5 h-5 text-accent-base" />
                    )}
                  </button>
                ))}
            </div>
          )}

          {/* Select Account */}
          {selectedChannel && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-text-secondary mb-3">Select Account</h3>
              {userAccounts
                .filter(a => a.type === selectedChannel.type && a.verified)
                .map((account) => (
                  <button
                    key={account.id}
                    onClick={() => setSelectedAccount(account)}
                    className={clsx(
                      'w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all',
                      selectedAccount?.id === account.id
                        ? 'border-accent-base bg-accent-subtle'
                        : 'border-border-default bg-surface-base hover:border-accent-base/50'
                    )}
                  >
                    <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center', selectedAccount?.id === account.id ? 'bg-accent-base' : 'bg-surface-elevated')}>
                      {getChannelIcon(account.type)}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-text-primary">{getAccountDisplay(account)}</p>
                      <p className="text-xs text-text-tertiary">
                        {account.type === 'bank' && account.bankName}
                        {account.type === 'upi' && 'UPI'}
                        {account.type === 'usdt' && account.network}
                        {account.isDefault && ' • Default'}
                      </p>
                    </div>
                    {selectedAccount?.id === account.id && (
                      <Check className="w-5 h-5 text-accent-base" />
                    )}
                  </button>
                ))}

              {userAccounts.filter(a => a.type === selectedChannel.type && a.verified).length === 0 && (
                <div className="bg-warning-base/10 border border-warning-base/20 rounded-lg p-4">
                  <p className="text-sm text-warning-base mb-2">No verified {selectedChannel.type.toUpperCase()} account found</p>
                  <button
                    onClick={() => {
                      setNewAccountForm({ type: selectedChannel.type as any });
                      setShowAddAccount(true);
                    }}
                    className="btn-primary text-sm"
                  >
                    <ArrowRight className="w-4 h-4 mr-1" /> Add {selectedChannel.type.toUpperCase()} Account
                  </button>
                </div>
              )}

              {/* Create Order Button */}
              {selectedAccount && !order && (
                <button
                  onClick={createOrder}
                  disabled={creating || !amount}
                  className="btn-primary w-full mt-4"
                >
                  {creating ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                    </span>
                  ) : (
                    `Withdraw {formatCurrency(parseInt(amount || '0'))}`
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Order Details - Submission Confirmation */}
        {order && (
          <div className="bg-surface-base rounded-xl border border-border-default p-5 space-y-5 animate-slide-up">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-text-primary">Withdrawal Submitted</h2>
              <button onClick={() => setOrder(null)} className="p-1 rounded-lg hover:bg-surface-elevated text-text-tertiary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-surface-elevated rounded-lg p-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-tertiary">Order ID</span>
                <span className="font-mono text-text-secondary truncate max-w-[150px]">{order.id}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-tertiary">Amount</span>
                <span className="font-bold text-xl text-text-primary">{formatCurrency(order.amount)}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-tertiary">Fee</span>
                <span className="font-medium text-danger-base">- {formatCurrency(order.fee)}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-tertiary">You Receive</span>
                <span className="font-bold text-xl text-success-base">{formatCurrency(order.actualAmount)}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-tertiary">Method</span>
                <span className="font-medium capitalize">{selectedChannel?.name || order.method}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-tertiary">Status</span>
                <span className="font-medium text-warning-base">{order.status}</span>
              </div>
            </div>

            <div className="bg-warning-base/10 border border-warning-base/20 rounded-lg p-3 text-sm text-warning-base">
              <p className="font-medium mb-1">Important:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Withdrawal is pending admin review</li>
                <li>Processing typically takes 2-24 hours</li>
                <li>You will be notified when processed</li>
                <li>Contact support if not processed within 24 hours</li>
              </ul>
            </div>
          </div>
        )}

        {/* Add Account Modal */}
        {showAddAccount && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowAddAccount(false)}>
            <div className="bg-surface-base rounded-xl border border-border-default max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-border-default flex items-center justify-between">
                <h2 className="text-xl font-bold text-text-primary">Add {newAccountForm.type?.toUpperCase()} Account</h2>
                <button onClick={() => setShowAddAccount(false)} className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {newAccountForm.type === 'bank' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Bank Name</label>
                      <input
                        type="text"
                        value={newAccountForm.bankName || ''}
                        onChange={(e) => setNewAccountForm({ ...newAccountForm, bankName: e.target.value })}
                        className="input-md w-full"
                        placeholder="e.g., HDFC Bank"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Account Number</label>
                      <input
                        type="text"
                        value={newAccountForm.accountNumber || ''}
                        onChange={(e) => setNewAccountForm({ ...newAccountForm, accountNumber: e.target.value })}
                        className="input-md w-full"
                        placeholder="e.g., 1234567890"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">IFSC Code</label>
                      <input
                        type="text"
                        value={newAccountForm.ifsc || ''}
                        onChange={(e) => setNewAccountForm({ ...newAccountForm, ifsc: e.target.value })}
                        className="input-md w-full"
                        placeholder="e.g., HDFC0001234"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Account Holder Name</label>
                      <input
                        type="text"
                        value={newAccountForm.accountHolder || ''}
                        onChange={(e) => setNewAccountForm({ ...newAccountForm, accountHolder: e.target.value })}
                        className="input-md w-full"
                        placeholder="e.g., John Doe"
                        required
                      />
                    </div>
                  </>
                )}

                {newAccountForm.type === 'upi' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">UPI ID</label>
                      <input
                        type="text"
                        value={newAccountForm.upiId || ''}
                        onChange={(e) => setNewAccountForm({ ...newAccountForm, upiId: e.target.value })}
                        className="input-md w-full"
                        placeholder="e.g., john@upi"
                        required
                      />
                    </div>
                  </>
                )}

                {newAccountForm.type === 'usdt' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">USDT Address</label>
                      <input
                        type="text"
                        value={newAccountForm.address || ''}
                        onChange={(e) => setNewAccountForm({ ...newAccountForm, address: e.target.value })}
                        className="input-md w-full"
                        placeholder="e.g., Txxx... or 0x..."
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Network</label>
                      <select
                        value={newAccountForm.network || 'TRC20'}
                        onChange={(e) => setNewAccountForm({ ...newAccountForm, network: e.target.value })}
                        className="input-md w-full"
                      >
                        <option value="TRC20">TRC20 (Tron)</option>
                        <option value="ERC20">ERC20 (Ethereum)</option>
                        <option value="BEP20">BEP20 (BSC)</option>
                      </select>
                    </div>
                  </>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-border-default">
                  <button onClick={() => setShowAddAccount(false)} className="btn-secondary">
                    Cancel
                  </button>
                  <button onClick={addAccount} className="btn-primary">
                    Add Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}