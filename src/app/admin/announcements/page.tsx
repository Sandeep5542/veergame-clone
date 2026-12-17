/* Admin Announcements Management Page */

'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, ChevronLeft, ChevronRight, Bell, Megaphone, UserCheck, Calendar, Save, Loader2, X } from 'lucide-react';
import { clsx } from 'clsx';
import type { AdminAnnouncement, AdminAnnouncementsListResponse, PaginatedResponse } from '@/types/admin';

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const TYPE_LABELS: Record<string, { label: string; icon: any; color: string }> = {
  banner: { label: 'Banner', icon: Megaphone, color: 'text-blue-500' },
  notification: { label: 'Notification', icon: Bell, color: 'text-green-500' },
  force_popup: { label: 'Force Popup', icon: UserCheck, color: 'text-purple-500' },
};

const TARGET_LABELS: Record<string, string> = {
  all: 'All Users',
  vip: 'VIP Only',
  new: 'New Users',
  inactive: 'Inactive Users',
};

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<AdminAnnouncement | null>(null);
  const [form, setForm] = useState({
    title: '', content: '', type: 'banner', target: 'all',
    linkUrl: '', imageUrl: '', startAt: '', endAt: '', priority: 0, isActive: true
  });
  const [saving, setSaving] = useState<string | null>(null);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      const res = await fetch(`/api/admin/announcements?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: AdminAnnouncementsListResponse = await res.json();
      setAnnouncements(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [pagination.page]);

  const handleEdit = (announcement: AdminAnnouncement) => {
    setEditing(announcement);
    setForm({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type,
      target: announcement.target,
      linkUrl: announcement.linkUrl || '',
      imageUrl: announcement.imageUrl || '',
      startAt: announcement.startAt ? new Date(announcement.startAt * 1000).toISOString().slice(0, 16) : '',
      endAt: announcement.endAt ? new Date(announcement.endAt * 1000).toISOString().slice(0, 16) : '',
      priority: announcement.priority,
      isActive: announcement.isActive,
    });
  };

  const handleNew = () => {
    setEditing({ id: '', title: '', content: '', type: 'banner', target: 'all', linkUrl: '', imageUrl: '', startAt: 0, endAt: null, priority: 0, isActive: true, createdBy: '', createdAt: 0, updatedAt: 0 });
    setForm({
      title: '', content: '', type: 'banner', target: 'all',
      linkUrl: '', imageUrl: '', startAt: new Date().toISOString().slice(0, 16), endAt: '', priority: 0, isActive: true
    });
  };

  const handleSave = async () => {
    const isNew = !editing.id;
    setSaving(editing.id || 'new');
    try {
      const res = await fetch('/api/admin/announcements', {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          startAt: form.startAt ? new Date(form.startAt).getTime() / 1000 : Math.floor(Date.now() / 1000),
          endAt: form.endAt ? new Date(form.endAt).getTime() / 1000 : null,
        }),
      });
      if (!res.ok) throw new Error('Failed to save');
      fetchAnnouncements();
      setEditing(null);
    } catch (err) {
      console.error(err);
      alert('Failed to save announcement');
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

  if (loading && announcements.length === 0) {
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
          <h1 className="text-2xl font-bold text-text-primary">Announcements</h1>
          <p className="text-text-tertiary mt-1">Manage banners, notifications, and force popups</p>
        </div>
        <button onClick={handleNew} className="btn-primary">
          <Plus className="w-4 h-4 mr-2" /> New Announcement
        </button>
      </div>

      {/* Announcements Table */}
      <div className="bg-surface-base rounded-xl border border-border-default overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-elevated border-b border-border-default">
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Title</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Type</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Target</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Schedule</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-text-secondary">Priority</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-text-secondary pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {announcements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-tertiary">
                    No announcements yet
                  </td>
                </tr>
              ) : (
                announcements.map((ann) => {
                  const typeInfo = TYPE_LABELS[ann.type] || TYPE_LABELS.banner;
                  const TypeIcon = typeInfo.icon;
                  const isActiveNow = ann.isActive &&
                    ann.startAt * 1000 <= Date.now() &&
                    (!ann.endAt || ann.endAt * 1000 > Date.now());
                  return (
                    <tr key={ann.id} className="hover:bg-surface-elevated/50 transition-colors">
                      <td className="px-4 py-4">
                        <div className="font-medium text-text-primary truncate max-w-xs">{ann.title}</div>
                        <div className="text-sm text-text-tertiary truncate max-w-xs">{ann.content}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-surface-elevated', typeInfo.color)}>
                          <TypeIcon className="w-3 h-3" />
                          {typeInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-text-secondary">
                        {TARGET_LABELS[ann.target] || ann.target}
                      </td>
                      <td className="px-4 py-4 text-sm text-text-tertiary">
                        <div>Start: {formatDate(ann.startAt)}</div>
                        <div>End: {ann.endAt ? formatDate(ann.endAt) : 'No end'}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium',
                          isActiveNow ? 'bg-success-base/10 text-success-base' : 'bg-text-tertiary/10 text-text-tertiary'
                        )}>
                          {isActiveNow ? 'Live' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-mono text-text-secondary">
                        #{ann.priority}
                      </td>
                      <td className="px-4 py-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleEdit(ann)} className="btn-secondary px-3 py-1.5 text-sm">
                            <Edit className="w-3 h-3 mr-1" /> Edit
                          </button>
                          <button onClick={() => { if(confirm('Delete?')) alert('Delete not implemented') }} className="btn-danger px-3 py-1.5 text-sm">
                            <Trash2 className="w-3 h-3 mr-1" /> Delete
                          </button>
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
              <button onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))} disabled={pagination.page === 1 || loading} className="btn-secondary px-3">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-text-secondary">Page {pagination.page} of {pagination.totalPages}</span>
              <button onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))} disabled={pagination.page === pagination.totalPages || loading} className="btn-secondary px-3">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit/New Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditing(null)}>
          <div className="bg-surface-base rounded-xl border border-border-default max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-border-default flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-primary">{editing.id ? 'Edit' : 'Create'} Announcement</h2>
              <button onClick={() => setEditing(null)} className="p-2 rounded-lg hover:bg-surface-elevated text-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-md w-full"
                  placeholder="Announcement title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Content *</label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  rows={4}
                  className="input-md w-full"
                  placeholder="Announcement content..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Type *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="input-md w-full"
                  >
                    <option value="banner">Banner</option>
                    <option value="notification">Notification</option>
                    <option value="force_popup">Force Popup</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Target *</label>
                  <select
                    value={form.target}
                    onChange={(e) => setForm({ ...form, target: e.target.value })}
                    className="input-md w-full"
                  >
                    <option value="all">All Users</option>
                    <option value="vip">VIP Only</option>
                    <option value="new">New Users</option>
                    <option value="inactive">Inactive Users</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Link URL</label>
                  <input
                    type="url"
                    value={form.linkUrl}
                    onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                    className="input-md w-full"
                    placeholder="https://example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Image URL</label>
                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="input-md w-full"
                    placeholder="https://example.com/image.png"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Start At *</label>
                  <input
                    type="datetime-local"
                    value={form.startAt}
                    onChange={(e) => setForm({ ...form, startAt: e.target.value })}
                    className="input-md w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">End At (optional)</label>
                  <input
                    type="datetime-local"
                    value={form.endAt}
                    onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                    className="input-md w-full"
                  />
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
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive ?? true}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 rounded border-border-input text-accent-base focus:ring-accent-base"
                  />
                  <span className="text-sm text-text-secondary">Active</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-default">
                <button onClick={() => setEditing(null)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-success"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save className="w-4 h-4" /> {editing.id ? 'Update' : 'Create'}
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