/* Admin Payments Configuration Page */

'use client';

import { useEffect, useState } from 'react';
import { Settings, Save, Loader2, CreditCard, Smartphone, Wallet, Banknote, ToggleLeft, ToggleRight, Plus, Trash2, X } from 'lucide-react';
import { clsx } from 'clsx';
import type { AdminPaymentChannel, AdminPaymentsListResponse } from '@/types/admin';

const TYPE_ICONS: Record<string, any> = {
  upi: Smartphone,
  bank: Banknote,
  usdt: Wallet,
  c2c: Wallet,
  card: CreditCard,
};

const TYPE_COLORS: Record<string, string> = {
  upi: 'text-green-500',
  bank: 'text-blue-500',
  usdt: 'text-orange-500',
  c2c: 'text-purple-500',
  card: 'text-indigo-500',
};

const PROVIDER_LABELS: Record<string, string> = {
  razorpay: 'Razorpay',
  stripe: 'Stripe',
  blockbee: 'BlockBee',
  manual: 'Manual',
};

export default function AdminPaymentsPage() {
  const [channels, setChannels] = useState<AdminPaymentChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingChannel, setEditingChannel] = useState<AdminPaymentChannel | null>(null);
  const [form, setForm] = useState({
    config: '', status: true, priority: 0,
    limits: '', supportedCurrencies: ''
  });
  const [saving, setSaving] = useState<string | null>(null);

  const fetchChannels = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/payments');
      if (!res.ok) throw new Error('Failed to fetch');
      const data: AdminPaymentsListResponse = await res.json();
      setChannels(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChannels();
  }, []);

  const handleEdit = (channel: AdminPaymentChannel) => {
    setEditingChannel(channel);
    setForm({
      config: JSON.stringify(channel.config, null, 2),
      status: channel.status,
      priority: channel.priority,
      limits: JSON.stringify(channel.limits, null, 2),
      supportedCurrencies: JSON.stringify(channel.supportedCurrencies),
    });
  };

  const handleSave = async () => {
    if (!editingChannel) return;

    setSaving(editingChannel.id);
    try {
      let config, limits, supportedCurrencies;
      try {
        config = JSON.parse(form.config);
        limits = JSON.parse(form.limits);
        supportedCurrencies = JSON.parse(form.supportedCurrencies);
      } catch {
        alert('Invalid JSON');
        return;
      }

      const res = await fetch(`/api/admin/payments/${editingChannel.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, status: form.status, priority: form.priority }),
      });

      if (!res.ok) throw new Error('Failed to save');
      fetchChannels();
      setEditingChannel(null);
    } catch (err) {
      console.error(err);
      alert('Failed to save payment channel');
    } finally {
      setSaving(null);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  if (loading && channels.length === 0) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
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
          <h1 className="text-2xl font-bold text-text-primary">Payment Channels</h1>
          <p className="text-text-tertiary mt-1">Configure payment gateways, limits, and priorities</p>
        </div>
      </div>

      {/* Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {channels.map((channel) => {
          const Icon = TYPE_ICONS[channel.type] || CreditCard;
          return (
            <div key={channel.id} className="bg-surface-base rounded-xl border border-border-default p-6 hover:border-accent-base/50 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${TYPE_COLORS[channel.type].replace('text-', '')}/10`)}>
                    <Icon className={clsx('w-6 h-6', TYPE_COLORS[channel.type])} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary text-lg">{channel.name}</h3>
                    <p className="text-sm text-text-tertiary">{PROVIDER_LABELS[channel.provider] || channel.provider} • {channel.type.toUpperCase()}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setForm({
                      config: JSON.stringify(channel.config, null, 2),
                      status: channel.status,
                      priority: channel.priority,
                      limits: JSON.stringify(channel.limits, null, 2),
                      supportedCurrencies: JSON.stringify(channel.supportedCurrencies)
                    });
                    setEditingChannel(channel);
                  }}
                  className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Provider</span>
                  <span className="font-medium">{PROVIDER_LABELS[channel.provider] || channel.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Status</span>
                  <span className={clsx('font-medium', channel.status ? 'text-success-base' : 'text-danger-base')}>
                    {channel.status ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Priority</span>
                  <span className="font-medium">#{channel.priority}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Currencies</span>
                  <span className="font-medium">{channel.supportedCurrencies.join(', ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Limits</span>
                  <span className="font-medium text-text-secondary truncate max-w-[200px]">{JSON.stringify(channel.limits)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Created</span>
                  <span className="text-text-secondary">{formatDate(channel.createdAt)}</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add New Channel Button */}
        <div className="bg-surface-base rounded-xl border-2 border-dashed border-border-default p-6 text-center hover:border-accent-base/50 transition-colors cursor-pointer"
          onClick={() => {
            setEditingChannel({
              id: '', type: '', provider: '', name: '', config: {}, status: true, limits: {}, priority: 0, supportedCurrencies: [], createdAt: 0, updatedAt: 0
            });
          }}
        >
          <Plus className="w-10 h-10 text-text-tertiary mx-auto mb-3" />
          <p className="text-text-secondary">Add New Payment Channel</p>
        </div>
      </div>

      {/* Edit Modal */}
      {editingChannel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditingChannel(null)}>
          <div className="bg-surface-base rounded-xl border border-border-default max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-border-default flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-primary">{editingChannel.id ? 'Edit' : 'Add'} Payment Channel</h2>
              <button onClick={() => setEditingChannel(null)} className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {!editingChannel.id && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Type</label>
                    <select
                      value={editingChannel.type}
                      onChange={(e) => setEditingChannel({ ...editingChannel!, type: e.target.value })}
                      className="input-md w-full"
                    >
                      <option value="">Select Type</option>
                      <option value="upi">UPI</option>
                      <option value="bank">Bank Transfer</option>
                      <option value="usdt">USDT</option>
                      <option value="c2c">C2C</option>
                      <option value="card">Card</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Provider</label>
                    <select
                      value={editingChannel.provider}
                      onChange={(e) => setEditingChannel({ ...editingChannel!, provider: e.target.value })}
                      className="input-md w-full"
                    >
                      <option value="">Select Provider</option>
                      <option value="razorpay">Razorpay</option>
                      <option value="stripe">Stripe</option>
                      <option value="blockbee">BlockBee</option>
                      <option value="manual">Manual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Name</label>
                    <input
                      type="text"
                      value={editingChannel.name}
                      onChange={(e) => setEditingChannel({ ...editingChannel!, name: e.target.value })}
                      className="input-md w-full"
                      placeholder="e.g., Razorpay UPI"
                    />
                  </div>
                </div>
              )}

              {editingChannel.type && (
                <>
                  {/* Dynamic Config Fields based on Type */}
                  <div className="space-y-4">
                    {editingChannel.type === 'upi' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-text-secondary mb-2">UPI ID *</label>
                          <input
                            type="text"
                            value={JSON.parse(form.config).upiId || ''}
                            onChange={(e) => {
                              const cfg = JSON.parse(form.config);
                              cfg.upiId = e.target.value;
                              setForm({ ...form, config: JSON.stringify(cfg, null, 2) });
                            }}
                            className="input-md w-full"
                            placeholder="e.g., merchant@upi"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-text-secondary mb-2">Merchant Name</label>
                          <input
                            type="text"
                            value={JSON.parse(form.config).merchantName || ''}
                            onChange={(e) => {
                              const cfg = JSON.parse(form.config);
                              cfg.merchantName = e.target.value;
                              setForm({ ...form, config: JSON.stringify(cfg, null, 2) });
                            }}
                            className="input-md w-full"
                            placeholder="e.g., VeerGame"
                          />
                        </div>
                      </div>
                    )}

                    {editingChannel.type === 'bank' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-text-secondary mb-2">Bank Name *</label>
                          <input
                            type="text"
                            value={JSON.parse(form.config).bankName || ''}
                            onChange={(e) => {
                              const cfg = JSON.parse(form.config);
                              cfg.bankName = e.target.value;
                              setForm({ ...form, config: JSON.stringify(cfg, null, 2) });
                            }}
                            className="input-md w-full"
                            placeholder="e.g., HDFC Bank"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-text-secondary mb-2">Account Number *</label>
                          <input
                            type="text"
                            value={JSON.parse(form.config).accountNumber || ''}
                            onChange={(e) => {
                              const cfg = JSON.parse(form.config);
                              cfg.accountNumber = e.target.value;
                              setForm({ ...form, config: JSON.stringify(cfg, null, 2) });
                            }}
                            className="input-md w-full"
                            placeholder="e.g., 1234567890"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-text-secondary mb-2">IFSC Code *</label>
                          <input
                            type="text"
                            value={JSON.parse(form.config).ifsc || ''}
                            onChange={(e) => {
                              const cfg = JSON.parse(form.config);
                              cfg.ifsc = e.target.value;
                              setForm({ ...form, config: JSON.stringify(cfg, null, 2) });
                            }}
                            className="input-md w-full"
                            placeholder="e.g., HDFC0001234"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-text-secondary mb-2">Account Holder Name *</label>
                          <input
                            type="text"
                            value={JSON.parse(form.config).accountHolder || ''}
                            onChange={(e) => {
                              const cfg = JSON.parse(form.config);
                              cfg.accountHolder = e.target.value;
                              setForm({ ...form, config: JSON.stringify(cfg, null, 2) });
                            }}
                            className="input-md w-full"
                            placeholder="e.g., John Doe"
                          />
                        </div>
                      </div>
                    )}

                    {editingChannel.type === 'usdt' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-text-secondary mb-2">USDT Address *</label>
                          <input
                            type="text"
                            value={JSON.parse(form.config).address || ''}
                            onChange={(e) => {
                              const cfg = JSON.parse(form.config);
                              cfg.address = e.target.value;
                              setForm({ ...form, config: JSON.stringify(cfg, null, 2) });
                            }}
                            className="input-md w-full"
                            placeholder="e.g., Txxx... or 0x..."
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-text-secondary mb-2">Network *</label>
                          <select
                            value={JSON.parse(form.config).network || 'TRC20'}
                            onChange={(e) => {
                              const cfg = JSON.parse(form.config);
                              cfg.network = e.target.value;
                              setForm({ ...form, config: JSON.stringify(cfg, null, 2) });
                            }}
                            className="input-md w-full"
                          >
                            <option value="TRC20">TRC20 (Tron)</option>
                            <option value="ERC20">ERC20 (Ethereum)</option>
                            <option value="BEP20">BEP20 (BSC)</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {editingChannel.type === 'c2c' && (
                      <div>
                        <p className="text-sm text-text-tertiary">C2C payments are handled manually. Configure any required fields in JSON below.</p>
                      </div>
                    )}

                    {/* Raw JSON Config (Advanced) */}
                    <details className="border border-border-default rounded-lg">
                      <summary className="p-3 font-medium text-text-secondary cursor-pointer">Advanced: Raw JSON Config</summary>
                      <div className="p-3 border-t border-border-default">
                        <label className="block text-sm font-medium text-text-secondary mb-2">Config (JSON)</label>
                        <textarea
                          value={form.config}
                          onChange={(e) => setForm({ ...form, config: e.target.value })}
                          rows={8}
                          className="input-md w-full font-mono text-sm bg-surface-elevated"
                          spellCheck={false}
                          placeholder='{"key_id": "", "key_secret": "", "webhook_secret": ""}'
                        />
                      </div>
                    </details>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Status</label>
                      <select
                        value={form.status.toString()}
                        onChange={(e) => setForm({ ...form, status: e.target.value === 'true' })}
                        className="input-md w-full"
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Priority</label>
                      <input
                        type="number"
                        value={form.priority}
                        onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) || 0 })}
                        className="input-md w-full"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Supported Currencies</label>
                      <input
                        type="text"
                        value={form.supportedCurrencies}
                        onChange={(e) => setForm({ ...form, supportedCurrencies: e.target.value })}
                        className="input-md w-full"
                        placeholder='["INR", "USDT"]'
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Limits (JSON)</label>
                    <textarea
                      value={form.limits}
                      onChange={(e) => setForm({ ...form, limits: e.target.value })}
                      rows={5}
                      className="input-md w-full font-mono text-sm bg-surface-elevated"
                      spellCheck={false}
                      placeholder='{"min": 100, "max": 500000, "daily": 1000000}'
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-border-default">
                    <button onClick={() => setEditingChannel(null)} className="btn-secondary">
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving === editingChannel.id}
                      className="btn-success"
                    >
                      {saving === editingChannel.id ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Save className="w-4 h-4" /> Save Changes
                        </span>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}