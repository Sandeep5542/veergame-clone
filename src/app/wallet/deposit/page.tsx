/* Wallet Deposit Page — Reads Payment Methods from Admin Config */

'use client';

import { useEffect, useState } from 'react';
import { QrCode, Smartphone, CreditCard, Wallet, AlertCircle, Loader2, X, Copy, Check } from 'lucide-react';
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

interface DepositOrder {
  id: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  paymentDetails: {
    upiId?: string;
    upiUrl?: string;
    merchantName?: string;
    amount?: number;
    referenceId?: string;
    bankName?: string;
    accountNumber?: string;
    ifsc?: string;
    accountHolder?: string;
    utrInstructions?: string;
    address?: string;
    network?: string;
    channelId?: string;
    [key: string]: unknown;
  };
  qrCodeUrl: string | null;
  expiresAt: number;
}

export default function DepositPage() {
  const [channels, setChannels] = useState<PaymentChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<PaymentChannel | null>(null);
  const [amount, setAmount] = useState('');
  const [quickAmount, setQuickAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [order, setOrder] = useState<DepositOrder | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const quickAmounts = [100, 500, 1000, 2000, 5000, 10000];

  const fetchChannels = async () => {
    try {
      const res = await fetch('/api/wallet/deposit/channels');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json() as { channels: PaymentChannel[] };
      setChannels(data.channels.filter((c: PaymentChannel) => c.status));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchChannels();
  }, []);

  const createOrder = async () => {
    if (!selectedChannel) return;
    const amt = parseInt(amount);
    if (!amt || amt < selectedChannel.limits.min || amt > selectedChannel.limits.max) {
      setError(`Amount must be between ₹${selectedChannel.limits.min} and ₹${selectedChannel.limits.max}`);
      return;
    }

    setCreating(true);
    setError('');
    try {
      const res = await fetch('/api/wallet/deposit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amt, method: selectedChannel.type, channelId: selectedChannel.id }),
      });
      const data = await res.json() as { order: DepositOrder; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to create order');
      setOrder(data.order);
      setSuccess('Order created! Complete payment using details below.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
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
          <h1 className="text-lg font-semibold text-text-primary">Deposit</h1>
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
              onChange={(e) => { setAmount(e.target.value); setQuickAmount(null); }}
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
                onClick={() => { setAmount(amt.toString()); setQuickAmount(amt); }}
                className={clsx(
                  'py-2 rounded-lg text-sm font-medium transition-colors',
                  quickAmount === amt
                    ? 'bg-accent-base text-accent-on'
                    : 'bg-surface-elevated text-text-primary hover:bg-accent-subtle'
                )}
              >
                {formatCurrency(amt)}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Methods */}
        <div>
          <h2 className="text-sm font-semibold text-text-secondary mb-3">Choose Payment Method</h2>
          {channels.length === 0 ? (
            <div className="bg-surface-base rounded-xl border border-border-default p-6 text-center">
              <AlertCircle className="w-10 h-10 text-warning-base mx-auto mb-3" />
              <p className="text-text-secondary">No payment methods available</p>
              <p className="text-text-tertiary text-sm mt-1">Admin needs to configure payment channels</p>
            </div>
          ) : (
            <div className="space-y-3">
              {channels
                .sort((a, b) => a.priority - b.priority)
                .map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => { setSelectedChannel(channel); setOrder(null); setSuccess(''); setError(''); }}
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

          {/* Create Order Button */}
          {selectedChannel && !order && (
            <button
              onClick={createOrder}
              disabled={creating || !amount}
              className="btn-primary w-full mt-4"
            >
              {creating ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Creating Order...
                </span>
              ) : (
                `Proceed to Pay {formatCurrency(parseInt(amount || '0'))}`
              )}
            </button>
          )}
        </div>

        {/* Order Details - Payment Instructions */}
        {order && (
          <div className="bg-surface-base rounded-xl border border-border-default p-5 space-y-5 animate-slide-up">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-text-primary">Complete Your Payment</h2>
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
                <span className="text-text-tertiary">Method</span>
                <span className="font-medium capitalize">{selectedChannel?.name || order.method}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-tertiary">Expires</span>
                <span className="text-text-secondary">{new Date(order.expiresAt * 1000).toLocaleTimeString()}</span>
              </div>
            </div>

            {/* Payment Details Based on Method */}
            {selectedChannel?.type === 'upi' && order.paymentDetails && (
              <div className="space-y-4">
                <h3 className="font-medium text-text-primary">UPI Payment</h3>

                {(order.paymentDetails.upiId as string) && (
                  <div className="bg-surface-elevated rounded-lg p-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-text-tertiary">UPI ID</span>
                      <span className="font-mono text-text-primary">{order.paymentDetails.upiId}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => copyToClipboard(order.paymentDetails.upiId as string, 'UPI ID')}
                        className="btn-secondary flex-1 text-sm"
                      >
                        <Copy className="w-4 h-4 mr-1" /> Copy UPI ID
                      </button>
                      <button
                        onClick={() => {
                          const url = `upi://pay?pa=${order.paymentDetails.upiId}&pn=${selectedChannel?.name}&am=${order.amount / 100}&cu=INR`;
                          window.location.href = url;
                        }}
                        className="btn-primary flex-1 text-sm"
                      >
                        <Smartphone className="w-4 h-4 mr-1" /> Open UPI App
                      </button>
                    </div>
                  </div>
                )}

                {(order.qrCodeUrl as string) && (
                  <div className="text-center">
                    <p className="text-sm text-text-tertiary mb-2">Scan QR Code</p>
                    <img
                      src={order.qrCodeUrl as string}
                      alt="UPI QR Code"
                      className="w-48 h-48 mx-auto bg-white rounded-lg p-2"
                    />
                    <p className="text-xs text-text-tertiary mt-2">Scan with any UPI app (GPay, PhonePe, Paytm, etc.)</p>
                  </div>
                )}

                <div className="bg-warning-base/10 border border-warning-base/20 rounded-lg p-3 text-sm text-warning-base">
                  <p className="font-medium mb-1">Important:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Pay exact amount: <strong>{formatCurrency(order.amount)}</strong></li>
                    <li>Do not change amount or add notes</li>
                    <li>Payment auto-confirms within 5 minutes</li>
                    <li>If not auto-confirmed, use "Verify Payment" below</li>
                  </ul>
                </div>
              </div>
            )}

            {selectedChannel?.type === 'bank' && order.paymentDetails && (
              <div className="space-y-4">
                <h3 className="font-medium text-text-primary">Bank Transfer</h3>
                <div className="bg-surface-elevated rounded-lg p-4 space-y-3">
                  {order.paymentDetails.bankName && (
                    <div className="flex justify-between text-sm">
                      <span className="text-text-tertiary">Bank</span>
                      <span className="font-medium">{order.paymentDetails.bankName}</span>
                    </div>
                  )}
                  {order.paymentDetails.accountNumber && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-text-tertiary">Account Number</span>
                        <span className="font-mono text-text-primary">{order.paymentDetails.accountNumber}</span>
                      </div>
                      <button onClick={() => copyToClipboard(order.paymentDetails.accountNumber as string, 'Account Number')} className="btn-secondary text-sm w-full">
                        <Copy className="w-4 h-4 mr-1" /> Copy Account Number
                      </button>
                    </div>
                  )}
                  {order.paymentDetails.ifsc && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-text-tertiary">IFSC</span>
                        <span className="font-mono text-text-primary">{order.paymentDetails.ifsc}</span>
                      </div>
                      <button onClick={() => copyToClipboard(order.paymentDetails.ifsc as string, 'IFSC')} className="btn-secondary text-sm w-full">
                        <Copy className="w-4 h-4 mr-1" /> Copy IFSC
                      </button>
                    </div>
                  )}
                  {order.paymentDetails.accountHolder && (
                    <div className="flex justify-between text-sm">
                      <span className="text-text-tertiary">Account Holder</span>
                      <span className="font-medium">{order.paymentDetails.accountHolder}</span>
                    </div>
                  )}
                  <div className="bg-warning-base/10 border border-warning-base/20 rounded-lg p-3 text-sm text-warning-base">
                    <p className="font-medium mb-1">Transfer Instructions:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>Transfer <strong>exact amount</strong> only</li>
                      <li>Add UTR/Reference after transfer</li>
                      <li>Allow 2-4 hours for confirmation</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {selectedChannel?.type === 'usdt' && order.paymentDetails && (
              <div className="space-y-4">
                <h3 className="font-medium text-text-primary">USDT Deposit ({order.paymentDetails.network || 'TRC20'})</h3>
                <div className="bg-surface-elevated rounded-lg p-4 space-y-3">
                  {order.paymentDetails.address && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-text-tertiary">Deposit Address</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="flex-1 font-mono text-xs bg-bg-base px-2 py-1 rounded">{order.paymentDetails.address}</span>
                        <button onClick={() => copyToClipboard(order.paymentDetails.address as string, 'USDT Address')} className="btn-secondary text-sm">
                          <Copy className="w-4 h-4 mr-1" /> Copy
                        </button>
                      </div>
                    </div>
                  )}
                  {(order.qrCodeUrl as string) && (
                    <div className="text-center">
                      <p className="text-sm text-text-tertiary mb-2">Scan QR Code</p>
                      <img
                        src={order.qrCodeUrl as string}
                        alt="USDT QR Code"
                        className="w-48 h-48 mx-auto bg-white rounded-lg p-2"
                      />
                    </div>
                  )}
                  <div className="bg-warning-base/10 border border-warning-base/20 rounded-lg p-3 text-sm text-warning-base">
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>Send exact amount on <strong>{order.paymentDetails.network || 'TRC20'}</strong> network only</li>
                      <li>Minimum 1 confirmation required</li>
                      <li>Wrong network = permanent loss</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Manual UTR Submit */}
            <div className="bg-surface-elevated rounded-lg p-4">
              <h4 className="font-medium text-text-primary mb-3">Payment Done? Submit UTR</h4>
              <p className="text-sm text-text-tertiary mb-3">If payment not auto-confirmed, enter UTR/Transaction ID</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter 12-digit UTR"
                  className="input-md flex-1"
                  maxLength={12}
                />
                <button className="btn-primary">Submit UTR</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}