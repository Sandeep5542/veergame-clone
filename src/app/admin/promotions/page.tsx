/* Admin Promotions & VIP Management Page */

'use client';

import { useEffect, useState } from 'react';
import { Settings, Crown, Save, Loader2, Megaphone, PiggyBank, Users, Plus, X } from 'lucide-react';
import { clsx } from 'clsx';
import type { AdminPromotionConfig, VipLevel, StrongBox, AdminPromotionsListResponse } from '@/types/admin';

const TYPE_LABELS: Record<string, string> = {
  commission: 'Referral Commission',
  signin: 'Daily Sign-In',
  first_recharge: 'First Recharge Bonus',
  invitation: 'Invitation Rewards',
  turntable: 'Turntable / Lucky Wheel',
  jackpot: 'Super Jackpot',
  coupon: 'Recharge Coupons',
  gift: 'Gift Codes',
  vip_rebate: 'VIP Rebate',
  strongbox: 'Strong Box Savings',
};

const TYPE_ICONS: Record<string, any> = {
  commission: Users,
  signin: Megaphone,
  first_recharge: Megaphone,
  invitation: Users,
  turntable: Megaphone,
  jackpot: Megaphone,
  coupon: Megaphone,
  gift: Megaphone,
  vip_rebate: Crown,
  strongbox: PiggyBank,
};

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<AdminPromotionConfig[]>([]);
  const [vipLevels, setVipLevels] = useState<VipLevel[]>([]);
  const [strongBoxes, setStrongBoxes] = useState<StrongBox[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPromo, setEditingPromo] = useState<AdminPromotionConfig | null>(null);
  const [editingVip, setEditingVip] = useState<VipLevel | null>(null);
  const [promoForm, setPromoForm] = useState({ config: '', status: true });
  const [vipForm, setVipForm] = useState({
    name: '', minExp: 0, maxExp: '', dailyRebateRate: 0, weeklyRebateRate: 0, monthlyRebateRate: 0, privileges: ''
  });
  const [saving, setSaving] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/promotions');
      if (!res.ok) throw new Error('Failed to fetch');
      const data: AdminPromotionsListResponse = await res.json();
      setPromotions(data.promotions || []);
      setVipLevels(data.vipLevels || []);
      setStrongBoxes(data.strongBoxes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePromoEdit = (promo: AdminPromotionConfig) => {
    setEditingPromo(promo);
    setPromoForm({ config: JSON.stringify(promo.config, null, 2), status: promo.status });
  };

  const handleVipEdit = (vip: VipLevel) => {
    setEditingVip(vip);
    setVipForm({
      name: vip.name,
      minExp: vip.minExp,
      maxExp: vip.maxExp?.toString() || '',
      dailyRebateRate: vip.dailyRebateRate,
      weeklyRebateRate: vip.weeklyRebateRate,
      monthlyRebateRate: vip.monthlyRebateRate,
      privileges: JSON.stringify(vip.privileges, null, 2),
    });
  };

  const handlePromoSave = async () => {
    if (!editingPromo) return;

    setSaving(editingPromo.id);
    try {
      let config;
      try {
        config = JSON.parse(promoForm.config);
      } catch {
        alert('Invalid JSON config');
        return;
      }

      const res = await fetch(`/api/admin/promotions/${editingPromo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, status: promoForm.status, type: 'promotion' }),
      });

      if (!res.ok) throw new Error('Failed to save');
      fetchData();
      setEditingPromo(null);
    } catch (err) {
      console.error(err);
      alert('Failed to save promotion');
    } finally {
      setSaving(null);
    }
  };

  const handleVipSave = async () => {
    if (!editingVip) return;

    setSaving(`vip-${editingVip.level}`);
    try {
      let privileges;
      try {
        privileges = JSON.parse(vipForm.privileges);
      } catch {
        alert('Invalid JSON privileges');
        return;
      }

      const res = await fetch(`/api/admin/promotions/${editingVip.level}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: { privileges },
          status: true,
          type: 'vip',
        }),
      });

      if (!res.ok) throw new Error('Failed to save');
      fetchData();
      setEditingVip(null);
    } catch (err) {
      console.error(err);
      alert('Failed to save VIP level');
    } finally {
      setSaving(null);
    }
  };

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return '—';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const formatPercent = (rate: number) => (rate * 100).toFixed(2) + '%';

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-surface-elevated rounded w-1/4 mb-6" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-surface-base rounded-xl p-6 border border-border-default">
              <div className="h-4 bg-surface-elevated rounded w-1/2 mb-4" />
              <div className="space-y-3">
                <div className="h-3 bg-surface-elevated rounded w-1/3" />
                <div className="h-3 bg-surface-elevated rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Promotions & VIP</h1>
          <p className="text-text-tertiary mt-1">Configure promotions, VIP levels, and savings products</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-surface-base rounded-xl border border-border-default overflow-hidden">
        <div className="flex border-b border-border-default overflow-x-auto">
          {[
            { id: 'promotions', label: 'Promotions', icon: Megaphone },
            { id: 'vip', label: 'VIP Levels', icon: Crown },
            { id: 'strongbox', label: 'Strong Box', icon: PiggyBank },
          ].map((tab) => (
            <button
              key={tab.id}
              className="px-4 py-3 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors whitespace-nowrap"
            >
              <tab.icon className="w-4 h-4 inline mr-2" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Promotions Tab */}
          <div className="space-y-6">
            {promotions.length === 0 ? (
              <div className="text-center py-12 text-text-tertiary">No promotions configured</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {promotions.map((promo) => {
                  const Icon = TYPE_ICONS[promo.type] || Megaphone;
                  return (
                    <div key={promo.id} className="bg-surface-elevated rounded-xl p-4 border border-border-default hover:border-accent-base/50 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-accent-subtle rounded-lg flex items-center justify-center">
                            <Icon className="w-4 h-4 text-accent-base" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-text-primary">{TYPE_LABELS[promo.type] || promo.name}</h4>
                            <p className="text-xs text-text-tertiary">{promo.type}</p>
                          </div>
                        </div>
                        <span className={clsx('px-2 py-1 rounded-full text-xs font-medium', promo.status ? 'bg-success-base/10 text-success-base' : 'bg-danger-base/10 text-danger-base')}>
                          {promo.status ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <div className="text-sm text-text-tertiary space-y-1 mb-4">
                        <div>Created: {formatDate(promo.createdAt)}</div>
                        <div>Updated: {formatDate(promo.updatedAt)}</div>
                        {promo.startAt && <div>Starts: {formatDate(promo.startAt)}</div>}
                        {promo.endAt && <div>Ends: {formatDate(promo.endAt)}</div>}
                      </div>

                      <button
                        onClick={() => handlePromoEdit(promo)}
                        className="btn-secondary w-full text-sm"
                      >
                        <Settings className="w-3 h-3 mr-1" /> Configure
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* VIP Levels Tab */}
          <div className="space-y-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-default">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Level</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Min EXP</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Max EXP</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Daily Rebate</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Weekly Rebate</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Monthly Rebate</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-text-secondary pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-hairline">
                  {vipLevels.map((vip) => (
                    <tr key={vip.level} className="hover:bg-surface-elevated/50">
                      <td className="px-4 py-3 font-mono text-text-primary">Lv.{vip.level}</td>
                      <td className="px-4 py-3 font-semibold text-text-primary">{vip.name}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{vip.minExp.toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{vip.maxExp ? vip.maxExp.toLocaleString() : '∞'}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{formatPercent(vip.dailyRebateRate)}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{formatPercent(vip.weeklyRebateRate)}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{formatPercent(vip.monthlyRebateRate)}</td>
                      <td className="px-4 py-3 text-right pr-4">
                        <button
                          onClick={() => handleVipEdit(vip)}
                          className="btn-secondary text-sm"
                        >
                          <Settings className="w-3 h-3 mr-1" /> Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Strong Box Tab */}
          <div className="space-y-6">
            {strongBoxes.length === 0 ? (
              <div className="text-center py-12 text-text-tertiary">No Strong Box products configured</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {strongBoxes.map((box) => (
                  <div key={box.id} className="bg-surface-elevated rounded-xl p-4 border border-border-default">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-text-primary">Strong Box</h4>
                      <span className={clsx('px-2 py-1 rounded-full text-xs font-medium', box.status === 'active' ? 'bg-success-base/10 text-success-base' : 'bg-text-tertiary/10 text-text-tertiary')}>
                        {box.status}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm text-text-tertiary mb-4">
                      <div>Principal: <span className="font-mono text-text-primary">₹{(box.principal / 100).toLocaleString()}</span></div>
                      <div>Interest Rate: <span className="font-medium text-text-primary">{(box.interestRate * 100).toFixed(2)}% daily</span></div>
                      <div>Matures: <span>{formatDate(box.matureAt)}</span></div>
                      <div>Auto Renew: <span>{box.autoRenew ? 'Yes' : 'No'}</span></div>
                      <div>Total Interest Paid: <span className="font-mono text-text-primary">₹{(box.totalInterestPaid / 100).toLocaleString()}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Promo Edit Modal */}
      {editingPromo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditingPromo(null)}>
          <div className="bg-surface-base rounded-xl border border-border-default max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-border-default flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-primary">Configure {TYPE_LABELS[editingPromo.type] || editingPromo.name}</h2>
              <button onClick={() => setEditingPromo(null)} className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Status</label>
                <select
                  value={promoForm.status.toString()}
                  onChange={(e) => setPromoForm({ ...promoForm, status: e.target.value === 'true' })}
                  className="input-md w-full md:w-1/2"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Config (JSON)</label>
                <textarea
                  value={promoForm.config}
                  onChange={(e) => setPromoForm({ ...promoForm, config: e.target.value })}
                  rows={15}
                  className="input-md w-full font-mono text-sm bg-surface-elevated"
                  spellCheck={false}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-default">
                <button onClick={() => setEditingPromo(null)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  onClick={handlePromoSave}
                  disabled={saving === editingPromo.id}
                  className="btn-success"
                >
                  {saving === editingPromo.id ? (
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
            </div>
          </div>
        </div>
      )}

      {/* VIP Edit Modal */}
      {editingVip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditingVip(null)}>
          <div className="bg-surface-base rounded-xl border border-border-default max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-border-default flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-primary">Edit VIP Level {editingVip.level}</h2>
              <button onClick={() => setEditingVip(null)} className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Name</label>
                  <input
                    type="text"
                    value={vipForm.name}
                    onChange={(e) => setVipForm({ ...vipForm, name: e.target.value })}
                    className="input-md w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Min EXP</label>
                  <input
                    type="number"
                    value={vipForm.minExp}
                    onChange={(e) => setVipForm({ ...vipForm, minExp: parseInt(e.target.value) || 0 })}
                    className="input-md w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Max EXP (empty = ∞)</label>
                  <input
                    type="text"
                    value={vipForm.maxExp}
                    onChange={(e) => setVipForm({ ...vipForm, maxExp: e.target.value })}
                    className="input-md w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Daily Rebate %</label>
                  <input
                    type="number"
                    step="0.01"
                    value={vipForm.dailyRebateRate * 100}
                    onChange={(e) => setVipForm({ ...vipForm, dailyRebateRate: parseFloat(e.target.value) / 100 || 0 })}
                    className="input-md w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Weekly Rebate %</label>
                  <input
                    type="number"
                    step="0.01"
                    value={vipForm.weeklyRebateRate * 100}
                    onChange={(e) => setVipForm({ ...vipForm, weeklyRebateRate: parseFloat(e.target.value) / 100 || 0 })}
                    className="input-md w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Monthly Rebate %</label>
                  <input
                    type="number"
                    step="0.01"
                    value={vipForm.monthlyRebateRate * 100}
                    onChange={(e) => setVipForm({ ...vipForm, monthlyRebateRate: parseFloat(e.target.value) / 100 || 0 })}
                    className="input-md w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Privileges (JSON)</label>
                <textarea
                  value={vipForm.privileges}
                  onChange={(e) => setVipForm({ ...vipForm, privileges: e.target.value })}
                  rows={8}
                  className="input-md w-full font-mono text-sm bg-surface-elevated"
                  spellCheck={false}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-default">
                <button onClick={() => setEditingVip(null)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  onClick={handleVipSave}
                  disabled={saving === `vip-${editingVip.level}`}
                  className="btn-success"
                >
                  {saving === `vip-${editingVip.level}` ? (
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
}