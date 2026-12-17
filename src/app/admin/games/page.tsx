/* Admin Games Management Page */

'use client';

import { useEffect, useState } from 'react';
import { Gamepad2, Settings, Wrench, Play, Pause, X, Save, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import type { AdminGameConfig } from '@/types/admin';

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any; label: string }> = {
  active: { bg: 'bg-success-base/10', text: 'text-success-base', icon: Play, label: 'Active' },
  maintenance: { bg: 'bg-warning-base/10', text: 'text-warning-base', icon: Wrench, label: 'Maintenance' },
  disabled: { bg: 'bg-danger-base/10', text: 'text-danger-base', icon: X, label: 'Disabled' },
};

const GAME_TYPES: Record<string, string> = {
  lottery: 'Lottery',
  instant: 'Instant',
  racing: 'Racing',
};

export default function AdminGamesPage() {
  const [games, setGames] = useState<AdminGameConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingGame, setEditingGame] = useState<AdminGameConfig | null>(null);
  const [editForm, setEditForm] = useState({ config: '', status: '', minBet: 0, maxBet: 0 });
  const [saving, setSaving] = useState<string | null>(null);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/games');
      if (!res.ok) throw new Error('Failed to fetch');
      const data: { data: AdminGameConfig[] } = await res.json();
      setGames(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGames();
  }, []);

  const handleEdit = (game: AdminGameConfig) => {
    setEditingGame(game);
    setEditForm({
      config: JSON.stringify(game.config, null, 2),
      status: game.status,
      minBet: game.minBet,
      maxBet: game.maxBet,
    });
  };

  const handleSave = async () => {
    if (!editingGame) return;

    setSaving(editingGame.id);
    try {
      let config;
      try {
        config = JSON.parse(editForm.config);
      } catch {
        alert('Invalid JSON config');
        return;
      }

      const res = await fetch(`/api/admin/games/${editingGame.code}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          status: editForm.status,
          minBet: editForm.minBet,
          maxBet: editForm.maxBet,
        }),
      });

      if (!res.ok) throw new Error('Failed to save');
      fetchGames();
      setEditingGame(null);
    } catch (err) {
      console.error(err);
      alert('Failed to save game config');
    } finally {
      setSaving(null);
    }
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

  const formatCurrency = (paise: number) => {
    const rupees = paise / 100;
    return '₹' + rupees.toLocaleString('en-IN');
  };

  if (loading && games.length === 0) {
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
          <h1 className="text-2xl font-bold text-text-primary">Game Management</h1>
          <p className="text-text-tertiary mt-1">Configure games, odds, and status</p>
        </div>
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game) => {
          const statusCfg = STATUS_CONFIG[game.status] || STATUS_CONFIG.active;
          const StatusIcon = statusCfg.icon;
          return (
            <div key={game.id} className="bg-surface-base rounded-xl border border-border-default p-6 hover:border-accent-base/50 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-accent-subtle rounded-xl flex items-center justify-center">
                    <Gamepad2 className="w-6 h-6 text-accent-base" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary text-lg">{game.name}</h3>
                    <p className="text-sm text-text-tertiary">{game.code} • {GAME_TYPES[game.type] || game.type}</p>
                  </div>
                </div>
                <span className={clsx('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', statusCfg.bg, statusCfg.text)}>
                  <StatusIcon className="w-3 h-3" />
                  {statusCfg.label}
                </span>
              </div>

              <div className="space-y-3 mb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Min Bet</span>
                  <span className="font-mono text-text-primary">{formatCurrency(game.minBet)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Max Bet</span>
                  <span className="font-mono text-text-primary">{formatCurrency(game.maxBet)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Draw Interval</span>
                  <span className="font-medium">{game.drawIntervalSeconds}s</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Today's Bets</span>
                  <span className="font-medium">{game.todayBets.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Today's Volume</span>
                  <span className="font-medium">{formatCurrency(game.todayVolume)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-tertiary">Pending Issues</span>
                  <span className="font-medium">{game.pendingIssues}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(game)}
                  className="btn-secondary flex-1"
                >
                  <Settings className="w-4 h-4 mr-2" /> Configure
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Modal */}
      {editingGame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditingGame(null)}>
          <div className="bg-surface-base rounded-xl border border-border-default max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-border-default flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-primary">Configure {editingGame.name}</h2>
              <button onClick={() => setEditingGame(null)} className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="input-md w-full md:w-1/2"
                >
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>

              {/* Min/Max Bet */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Min Bet (paise)</label>
                  <input
                    type="number"
                    value={editForm.minBet}
                    onChange={(e) => setEditForm({ ...editForm, minBet: parseInt(e.target.value) || 0 })}
                    className="input-md w-full"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Max Bet (paise)</label>
                  <input
                    type="number"
                    value={editForm.maxBet}
                    onChange={(e) => setEditForm({ ...editForm, maxBet: parseInt(e.target.value) || 0 })}
                    className="input-md w-full"
                    min="1"
                  />
                </div>
              </div>

              {/* Config JSON */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Game Config (JSON)</label>
                <textarea
                  value={editForm.config}
                  onChange={(e) => setEditForm({ ...editForm, config: e.target.value })}
                  rows={15}
                  className="input-md w-full font-mono text-sm bg-surface-elevated"
                  spellCheck={false}
                />
                <p className="text-xs text-text-tertiary mt-1">Bet types, odds, rules, and game-specific settings</p>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-border-default">
                <button onClick={() => setEditingGame(null)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving === editingGame.id}
                  className="btn-success"
                >
                  {saving === editingGame.id ? (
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