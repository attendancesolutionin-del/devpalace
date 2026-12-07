'use client'

import React, { useEffect, useState } from 'react';
import { Download, Plus, RefreshCw, Shield, Trash2 } from 'lucide-react';
import {
  ENQUIRY_STATUSES,
  type AuditEvent,
  type BusinessSettings,
  type ContactSettings,
  type EnquiryRecord,
  type EnquiryStatus,
  type SeoSettings,
} from '../../lib/shared/schemas';

const fieldCls =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--dp-border-strong)] bg-white text-[14px] text-[var(--dp-text)] focus:border-[var(--dp-berry)] focus:outline-none';
const labelCls = 'block text-[12px] font-semibold text-[var(--dp-text-secondary)] mb-1';
const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-[13px] font-semibold bg-[var(--dp-berry-dark)] text-white hover:bg-[var(--dp-berry-deep)] disabled:opacity-50 cursor-pointer';

const STATUS_STYLE: Record<EnquiryStatus, { label: string; bg: string; text: string }> = {
  new: { label: 'New', bg: 'var(--dp-info-soft)', text: 'var(--dp-info)' },
  contacted: { label: 'Contacted', bg: 'var(--dp-warning-soft)', text: 'var(--dp-warning)' },
  'follow-up': { label: 'Follow-up', bg: 'var(--dp-champagne-soft)', text: 'var(--dp-gold-text)' },
  converted: { label: 'Converted', bg: 'var(--dp-success-soft)', text: 'var(--dp-success)' },
  closed: { label: 'Closed', bg: '#EFECEC', text: 'var(--dp-text-muted)' },
};

export function EnquiryCrmModule({
  apiFetch,
  token,
  onSaved,
  onError,
}: {
  apiFetch: <T>(url: string, opts?: RequestInit) => Promise<T>;
  token: string;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [items, setItems] = useState<EnquiryRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('new');
  const [editNotes, setEditNotes] = useState('');

  async function load() {
    const q = new URLSearchParams({
      status: statusFilter,
      q: search,
      page: String(page),
      pageSize: '12',
    });
    const res = await apiFetch<{ items: EnquiryRecord[]; total: number }>(
      `/api/admin/enquiries?${q.toString()}`,
    );
    setItems(res.items);
    setTotal(res.total);
  }

  useEffect(() => {
    load();
  }, [statusFilter, search, page]);

  function openDetail(item: EnquiryRecord) {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.internalNotes);
  }

  async function saveDetail() {
    if (!selected) return;
    try {
      const updated = await apiFetch<EnquiryRecord>(`/api/admin/enquiries/${selected.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: editStatus,
          internalNotes: editNotes,
          expectedRevision: selected.revision,
        }),
      });
      setSelected(updated);
      await load();
      onSaved('Enquiry record updated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to update enquiry.');
    }
  }

  async function deleteEnquiry(id: string) {
    try {
      await apiFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      if (selected?.id === id) setSelected(null);
      await load();
      onSaved('Enquiry deleted per retention action.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to delete enquiry.');
    }
  }

  async function exportCsv() {
    try {
      const res = await fetch('/api/admin/enquiries/export.csv', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dev-palace-enquiries.csv';
      a.click();
      URL.revokeObjectURL(url);
      onSaved('Enquiries exported to CSV.');
    } catch {
      onError('Unable to export CSV.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--dp-text)]">Enquiry CRM</h2>
          <p className="text-[13px] text-[var(--dp-text-muted)]">
            Private event enquiries saved outside public folders. Total matching:{' '}
            <span className="font-mono tabular-nums font-semibold">{total}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] border border-[var(--dp-border-strong)] bg-white text-[13px] font-semibold text-[var(--dp-text)] hover:bg-[#FAF8F5] cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['all', ...ENQUIRY_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-[7px] text-[12px] font-semibold capitalize cursor-pointer ${
                statusFilter === st
                  ? 'bg-[var(--dp-berry-dark)] text-white'
                  : 'bg-white border border-[var(--dp-border)] text-[var(--dp-text-secondary)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search name, mobile, occasion..."
          className="md:w-72 px-3 py-2 rounded-[8px] border border-[var(--dp-border-strong)] bg-white text-[13px]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-[14px] border border-[var(--dp-border)] divide-y divide-[var(--dp-border)]">
          {items.length === 0 ? (
            <div className="p-10 text-center text-[14px] text-[var(--dp-text-muted)]">
              No enquiries match the selected filter.
            </div>
          ) : (
            items.map((item) => {
              const st = STATUS_STYLE[item.status];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openDetail(item)}
                  className={`w-full p-4 text-left hover:bg-[#FAF8F5] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer ${
                    selected?.id === item.id ? 'bg-[#FAF8F5]' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-[15px] text-[var(--dp-text)]">
                        {item.name}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-[5px] text-[11px] font-semibold"
                        style={{ backgroundColor: st.bg, color: st.text }}
                      >
                        {st.label}
                      </span>
                    </div>
                    <p className="text-[13px] text-[var(--dp-text-secondary)] mt-1">
                      {item.eventType} · <span className="font-mono">{item.mobile}</span>
                      {item.preferredDate ? ` · Date: ${item.preferredDate}` : ''}
                    </p>
                  </div>
                  <span className="text-[12px] font-mono tabular-nums text-[var(--dp-text-muted)]">
                    {new Date(item.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-[14px] border border-[var(--dp-border)] p-5">
          {!selected ? (
            <p className="text-[14px] text-[var(--dp-text-muted)] py-8 text-center">
              Select an enquiry to view details, update follow-up status, or add internal notes.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-[var(--dp-border)] pb-3">
                <div>
                  <h3 className="font-semibold text-[17px] text-[var(--dp-text)]">{selected.name}</h3>
                  <p className="text-[13px] font-mono text-[var(--dp-text-secondary)]">
                    {selected.mobile} {selected.email ? `· ${selected.email}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteEnquiry(selected.id)}
                  aria-label="Delete enquiry"
                  className="p-2 text-[var(--dp-error)] hover:bg-[var(--dp-error-soft)] rounded-[6px] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <dt className="text-[var(--dp-text-muted)]">Occasion</dt>
                  <dd className="font-medium">{selected.eventType}</dd>
                </div>
                <div>
                  <dt className="text-[var(--dp-text-muted)]">Preferred Date</dt>
                  <dd className="font-medium font-mono">
                    {selected.preferredDate || 'Not specified'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--dp-text-muted)]">Space Preference</dt>
                  <dd className="font-medium">{selected.venuePreference || 'Open'}</dd>
                </div>
                <div>
                  <dt className="text-[var(--dp-text-muted)]">Guest Estimate</dt>
                  <dd className="font-medium tabular-nums">
                    {selected.guestCount || 'Not specified'}
                  </dd>
                </div>
              </dl>

              {selected.message ? (
                <div className="p-3 rounded-[8px] bg-[#FAF8F5] text-[13px] text-[var(--dp-text-secondary)]">
                  <span className="block text-[11px] font-semibold uppercase text-[var(--dp-text-muted)] mb-1">
                    Visitor Message
                  </span>
                  {selected.message}
                </div>
              ) : null}

              <div>
                <label className={labelCls}>Follow-up Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                  className={fieldCls}
                >
                  {ENQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_STYLE[st].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Internal Owner Notes (Private)</label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Call outcome, visit schedule, or date availability notes..."
                  className={fieldCls}
                />
              </div>

              <button type="button" onClick={saveDetail} className={`${btnPrimary} w-full`}>
                Save Enquiry Update
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function BusinessContactSettingsModule({
  apiFetch,
  onSaved,
  onError,
}: {
  apiFetch: <T>(url: string, opts?: RequestInit) => Promise<T>;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [business, setBusiness] = useState<BusinessSettings | null>(null);
  const [contact, setContact] = useState<ContactSettings | null>(null);
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');

  useEffect(() => {
    Promise.all([
      apiFetch<BusinessSettings>('/api/admin/settings/business'),
      apiFetch<ContactSettings>('/api/admin/settings/contact'),
    ]).then(([b, c]) => {
      setBusiness(b);
      setContact(c);
    });
  }, [apiFetch]);

  if (!business || !contact) {
    return <p className="text-sm text-[var(--dp-text-muted)]">Loading settings...</p>;
  }

  async function saveBusiness(e: React.FormEvent) {
    e.preventDefault();
    if (!business) return;
    try {
      const saved = await apiFetch<BusinessSettings>('/api/admin/settings/business', {
        method: 'PUT',
        body: JSON.stringify(business),
      });
      setBusiness(saved);
      onSaved('Business profile settings saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  }

  async function saveContact(e: React.FormEvent) {
    e.preventDefault();
    if (!contact) return;
    try {
      const saved = await apiFetch<ContactSettings>('/api/admin/settings/contact', {
        method: 'PUT',
        body: JSON.stringify(contact),
      });
      setContact(saved);
      onSaved('Contact & verification settings saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  }

  async function rotatePass(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/rotate', {
        method: 'POST',
        body: JSON.stringify({ currentPasscode: curPass, newPasscode: newPass }),
      });
      setCurPass('');
      setNewPass('');
      onSaved('Owner passcode rotated and old sessions revoked.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to rotate passcode.');
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={saveBusiness}
        className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[var(--dp-border)] pb-3">
          <div>
            <h2 className="text-lg font-semibold">Business Profile &amp; Verification</h2>
            <p className="text-[13px] text-[var(--dp-text-muted)]">
              Blank or unverified details remain hidden on the public website.
            </p>
          </div>
          <button type="submit" className={btnPrimary}>
            Save Business Info
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Brand Name</label>
            <input
              value={business.brandName}
              onChange={(e) => setBusiness({ ...business, brandName: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>Owner Name</label>
            <input
              value={business.ownerName}
              onChange={(e) => setBusiness({ ...business, ownerName: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Verified Landmark</label>
            <input
              value={business.landmark}
              onChange={(e) => setBusiness({ ...business, landmark: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>Full Street Address (shown only when verified)</label>
            <input
              value={business.streetAddress}
              onChange={(e) => setBusiness({ ...business, streetAddress: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>PIN Code</label>
            <input
              value={business.pinCode}
              onChange={(e) => setBusiness({ ...business, pinCode: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>Established Year</label>
            <input
              value={business.establishedYear}
              onChange={(e) => setBusiness({ ...business, establishedYear: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>Google Search Console Token (Optional)</label>
            <input
              value={business.gscVerificationToken}
              onChange={(e) => setBusiness({ ...business, gscVerificationToken: e.target.value })}
              className={fieldCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-[13px]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={business.addressVerified}
              onChange={(e) => setBusiness({ ...business, addressVerified: e.target.checked })}
            />
            <span>Publish full street address &amp; PIN publicly</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={business.showEstablishedYear}
              onChange={(e) => setBusiness({ ...business, showEstablishedYear: e.target.checked })}
            />
            <span>Display established year publicly</span>
          </label>
        </div>
      </form>

      <form
        onSubmit={saveContact}
        className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[var(--dp-border)] pb-3">
          <div>
            <h2 className="text-lg font-semibold">Phone, WhatsApp &amp; Contact Channels</h2>
            <p className="text-[13px] text-[var(--dp-text-muted)]">
              Keep display number, callable `tel:` number, and WhatsApp international format separate.
            </p>
          </div>
          <button type="submit" className={btnPrimary}>
            Save Contact Info
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Display Telephone</label>
            <input
              value={contact.displayPhone}
              onChange={(e) => setContact({ ...contact, displayPhone: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>Verified Callable `tel:` Number</label>
            <input
              value={contact.callablePhone}
              onChange={(e) => setContact({ ...contact, callablePhone: e.target.value })}
              placeholder="+91..."
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>Verified WhatsApp Number (E.164)</label>
            <input
              value={contact.whatsappNumber}
              onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
              placeholder="91XXXXXXXXXX"
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>Email Address</label>
            <input
              type="email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Verified Visiting Hours</label>
            <input
              value={contact.openingHours}
              onChange={(e) => setContact({ ...contact, openingHours: e.target.value })}
              placeholder="Leave blank until confirmed"
              className={fieldCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-[13px]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={contact.showCallButton}
              onChange={(e) => setContact({ ...contact, showCallButton: e.target.checked })}
            />
            <span>Enable clickable `tel:` link</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={contact.showWhatsappButton}
              onChange={(e) => setContact({ ...contact, showWhatsappButton: e.target.checked })}
            />
            <span>Enable WhatsApp link</span>
          </label>
        </div>
      </form>

      <form
        onSubmit={rotatePass}
        className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[var(--dp-berry-dark)]" />
          <h2 className="text-base font-semibold">Rotate Owner Passcode</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className={labelCls}>Current Passcode</label>
            <input
              type="password"
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>New Passcode (min 8 chars)</label>
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className={fieldCls}
            />
          </div>
          <button type="submit" className={btnPrimary}>
            Update Passcode
          </button>
        </div>
      </form>
    </div>
  );
}

export function SeoBackupsAuditModule({
  apiFetch,
  onSaved,
  onError,
}: {
  apiFetch: <T>(url: string, opts?: RequestInit) => Promise<T>;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [seo, setSeo] = useState<SeoSettings | null>(null);
  const [backups, setBackups] = useState<
    Array<{ id: string; createdAt: string; type: string; fileCount: number }>
  >([]);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [newFrom, setNewFrom] = useState('');
  const [newTo, setNewTo] = useState('');

  const load = () =>
    Promise.all([
      apiFetch<SeoSettings>('/api/admin/seo'),
      apiFetch<Array<{ id: string; createdAt: string; type: string; fileCount: number }>>(
        '/api/admin/backups',
      ),
      apiFetch<AuditEvent[]>('/api/admin/audit'),
    ]).then(([s, b, a]) => {
      setSeo(s);
      setBackups(b);
      setAudit(a);
    });

  useEffect(() => {
    load();
  }, [apiFetch]);

  async function saveSeo() {
    if (!seo) return;
    try {
      const saved = await apiFetch<SeoSettings>('/api/admin/seo', {
        method: 'PUT',
        body: JSON.stringify(seo),
      });
      setSeo(saved);
      onSaved('SEO metadata and 301 redirect rules saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save SEO settings.');
    }
  }

  async function createBackup() {
    try {
      await apiFetch('/api/admin/backups', { method: 'POST' });
      await load();
      onSaved('Manual JSON snapshot backup created.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Backup failed.');
    }
  }

  async function restoreBackup(id: string) {
    try {
      const res = await apiFetch<{ preRestoreBackupId: string }>(
        `/api/admin/backups/${id}/restore`,
        { method: 'POST' },
      );
      await load();
      onSaved(`Backup restored. Safety snapshot saved as ${res.preRestoreBackupId}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Restore failed.');
    }
  }

  return (
    <div className="space-y-8">
      {seo ? (
        <section className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--dp-border)] pb-3">
            <div>
              <h2 className="text-lg font-semibold">SEO Metadata &amp; 301 Redirects</h2>
              <p className="text-[13px] text-[var(--dp-text-muted)]">
                Redirect rules are stored here for launch day. They are not applied to any URL
                while the site is pre-launch.
              </p>
            </div>
            <button type="button" onClick={saveSeo} className={btnPrimary}>
              Save SEO &amp; Redirects
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Canonical Site URL</label>
              <input
                value={seo.siteUrl}
                onChange={(e) => setSeo({ ...seo, siteUrl: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Default Page Title</label>
              <input
                value={seo.defaultTitle}
                onChange={(e) => setSeo({ ...seo, defaultTitle: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Default Meta Description</label>
              <textarea
                rows={2}
                value={seo.defaultDescription}
                onChange={(e) => setSeo({ ...seo, defaultDescription: e.target.value })}
                className={fieldCls}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--dp-border)] space-y-3">
            <h3 className="text-sm font-semibold">301 Redirect Rules ({seo.redirects.length})</h3>
            <p className="text-[12px] leading-relaxed rounded-[8px] border border-[var(--dp-warning)] bg-[var(--dp-warning-soft)] px-3 py-2 text-[var(--dp-warning)]">
              Pre-launch: rules are saved with the SEO settings but are intentionally not applied
              anywhere on the site yet. Redirects can be switched on at launch without reinstalling
              this editor.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                value={newFrom}
                onChange={(e) => setNewFrom(e.target.value)}
                placeholder="/old-url"
                className={`${fieldCls} sm:col-span-5`}
              />
              <input
                value={newTo}
                onChange={(e) => setNewTo(e.target.value)}
                placeholder="/new-url"
                className={`${fieldCls} sm:col-span-5`}
              />
              <button
                type="button"
                onClick={() => {
                  if (!newFrom.startsWith('/') || !newTo.startsWith('/')) {
                    onError('Redirect paths must start with "/".');
                    return;
                  }
                  setSeo({
                    ...seo,
                    redirects: [
                      ...seo.redirects,
                      {
                        id: `red_${Date.now()}`,
                        fromPath: newFrom.trim(),
                        toPath: newTo.trim(),
                        statusCode: 301,
                        enabled: true,
                        createdAt: new Date().toISOString(),
                      },
                    ],
                  });
                  setNewFrom('');
                  setNewTo('');
                }}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-[8px] border border-[var(--dp-border-strong)] text-[13px] font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            {seo.redirects.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between px-3 py-2 rounded-[8px] bg-[#FAF8F5] text-[13px]"
              >
                <span className="font-mono">
                  {r.fromPath} → {r.toPath} (301)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSeo({
                      ...seo,
                      redirects: seo.redirects.filter((x) => x.id !== r.id),
                    })
                  }
                  className="text-[var(--dp-error)] hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">JSON Snapshot Backups &amp; Restore</h2>
            <p className="text-[13px] text-[var(--dp-text-muted)]">
              Restoring automatically creates a pre-restore safety snapshot and locks writes.
            </p>
          </div>
          <button type="button" onClick={createBackup} className={btnPrimary}>
            <RefreshCw className="w-4 h-4" /> Create Backup Now
          </button>
        </div>

        <div className="divide-y divide-[var(--dp-border)] border-t border-[var(--dp-border)]">
          {backups.length === 0 ? (
            <p className="py-6 text-[13px] text-[var(--dp-text-muted)]">
              No manual backups created yet.
            </p>
          ) : (
            backups.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-4 text-[13px]">
                <div>
                  <span className="font-mono font-medium">{b.id}</span>
                  <span className="ml-2 text-[var(--dp-text-muted)]">
                    · {b.type} · {b.fileCount} stores ·{' '}
                    {new Date(b.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => restoreBackup(b.id)}
                  className="font-semibold text-[var(--dp-berry-dark)] hover:underline cursor-pointer"
                >
                  Restore
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-4">
        <h2 className="text-lg font-semibold">Recent Audit Trail</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--dp-border)] text-[var(--dp-text-muted)]">
                <th className="py-2 pr-4 font-semibold">Timestamp</th>
                <th className="py-2 pr-4 font-semibold">Action</th>
                <th className="py-2 pr-4 font-semibold">Actor</th>
                <th className="py-2 font-semibold">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--dp-border)]">
              {audit.slice(0, 25).map((ev) => (
                <tr key={ev.id}>
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-[12px] text-[var(--dp-text-muted)] whitespace-nowrap">
                    {new Date(ev.timestamp).toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-[12px]">{ev.action}</td>
                  <td className="py-2.5 pr-4">{ev.actor}</td>
                  <td className="py-2.5 text-[var(--dp-text-secondary)]">{ev.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}