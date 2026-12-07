'use client'

import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Building2,
  Database,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  PhoneCall,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { AdminAuthGate } from './AdminAuthGate';
import {
  BlogCmsEditor,
  PagesAndFaqsEditor,
  SpacesAndEventsEditor,
} from './AdminContentEditors';
import { AdminMediaLibrary } from './AdminMediaLibrary';
import {
  BusinessContactSettingsModule,
  EnquiryCrmModule,
  SeoBackupsAuditModule,
} from './AdminOperationsEditors';
import { ContactAnalyticsModule } from './ContactAnalyticsModule';
import { AppLink } from '../../lib/app-nav';

import type { EnquiryRecord } from '../../lib/shared/schemas';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'contact-analytics'
  | 'pages'
  | 'spaces'
  | 'media'
  | 'blogs'
  | 'settings'
  | 'seo';

const NAV_TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiry CRM', icon: Inbox },
  { id: 'contact-analytics', label: 'Call & WhatsApp Clicks', icon: PhoneCall },
  { id: 'pages', label: 'Pages & FAQs', icon: FileText },
  { id: 'spaces', label: 'Spaces & Events', icon: Building2 },
  { id: 'media', label: 'Media & Gallery', icon: ImageIcon },
  { id: 'blogs', label: 'Journal CMS', icon: BookOpen },
  { id: 'settings', label: 'Business & Contact', icon: Settings },
  { id: 'seo', label: 'SEO, Redirects & Backups', icon: Database },
];

interface OverviewPayload {
  counts: {
    publishedSpaces: number;
    totalSpaces: number;
    publishedEvents: number;
    publishedMedia: number;
    sampleMediaCount: number;
    publishedBlogs: number;
    draftBlogs: number;
    newEnquiries: number;
    totalEnquiries: number;
    activeRedirects: number;
    backupCount: number;
  };
  storage: {
    mediaBackend: string;
    supabaseConfigured: boolean;
  };
  contactClicks: {
    todayCall: number;
    todayWhatsapp: number;
    todayTotal: number;
  };
  recentEnquiries: EnquiryRecord[];
}

export function AdminWorkspace({ onPublicDataChanged }: { onPublicDataChanged: () => void }) {
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    loaded: boolean;
    setupRequired: boolean;
    managedByEnv: boolean;
  }>({ loaded: false, setupRequired: false, managedByEnv: false });

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [overview, setOverview] = useState<OverviewPayload | null>(null);

  useEffect(() => {
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then((d: { setupRequired: boolean; managedByEnv: boolean }) =>
        setAuthStatus({
          loaded: true,
          setupRequired: d.setupRequired,
          managedByEnv: d.managedByEnv,
        }),
      )
      .catch(() => setAuthStatus({ loaded: true, setupRequired: false, managedByEnv: false }));
  }, []);

  const apiFetch = useCallback(
    async <T,>(url: string, opts?: RequestInit): Promise<T> => {
      const headers = new Headers(opts?.headers);
      if (token) headers.set('Authorization', `Bearer ${token}`);
      if (opts?.body && !(opts.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...opts, headers });
      if (res.status === 401) {
        setToken(null);
        throw new Error('Session expired. Please sign in again.');
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((body as { error?: string }).error || 'Request failed');
      }
      return body as T;
    },
    [token],
  );

  const loadOverview = useCallback(() => {
    if (!token) return;
    apiFetch<OverviewPayload>('/api/admin/overview')
      .then(setOverview)
      .catch(() => undefined);
  }, [token, apiFetch]);

  useEffect(() => {
    if (token && tab === 'overview') {
      loadOverview();
    }
  }, [token, tab, loadOverview]);

  const notifySaved = useCallback(
    (text: string) => {
      setToast({ type: 'success', text });
      onPublicDataChanged();
      loadOverview();
    },
    [onPublicDataChanged, loadOverview],
  );

  const notifyError = useCallback((text: string) => {
    setToast({ type: 'error', text });
  }, []);

  async function handleLogout() {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken(null);
  }

  if (!authStatus.loaded) {
    return (
      <div className="min-h-screen bg-[#F7F5F2] flex items-center justify-center text-sm text-[var(--dp-text-muted)]">
        Checking owner CMS status...
      </div>
    );
  }

  if (!token) {
    return (
      <AdminAuthGate
        setupRequired={authStatus.setupRequired}
        managedByEnv={authStatus.managedByEnv}
        onAuthenticated={(newToken) => {
          setToken(newToken);
          setAuthStatus((s) => ({ ...s, setupRequired: false }));
        }}
      />
    );
  }

  const activeLabel = NAV_TABS.find((t) => t.id === tab)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[var(--dp-text)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-[var(--dp-border)] shrink-0">
        <div className="h-16 px-5 border-b border-[var(--dp-border)] flex items-center justify-between">
          <span className="font-display text-[22px] font-semibold tracking-wide text-[var(--dp-text)]">
            DEV PALACE
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--dp-berry-dark)]">
            CMS
          </span>
        </div>
        <nav aria-label="Admin Navigation" className="p-3 space-y-1 flex-1">
          {NAV_TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[9px] text-[13px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--dp-berry-dark)] text-white'
                    : 'text-[var(--dp-text-secondary)] hover:bg-[#F7F5F2] hover:text-[var(--dp-text)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-[var(--dp-border)] space-y-2 text-[13px]">
          <AppLink
            to="/"
            className="flex items-center gap-2 px-3 py-2 rounded-[8px] text-[var(--dp-text-secondary)] hover:bg-[#F7F5F2]"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Public Site</span>
          </AppLink>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] text-[var(--dp-error)] hover:bg-[var(--dp-error-soft)] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-white h-full border-r border-[var(--dp-border)] flex flex-col">
            <div className="h-16 px-5 border-b border-[var(--dp-border)] flex items-center justify-between">
              <span className="font-display text-xl font-semibold">DEV PALACE CMS</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-[6px]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-3 space-y-1 flex-1">
              {NAV_TABS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[9px] text-[13px] font-semibold cursor-pointer ${
                      tab === item.id
                        ? 'bg-[var(--dp-berry-dark)] text-white'
                        : 'text-[var(--dp-text-secondary)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[var(--dp-border)]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-[var(--dp-error)] text-[13px] font-semibold"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[var(--dp-border)] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open CMS menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-[8px] border border-[var(--dp-border)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-[13px] text-[var(--dp-text-muted)]">
              <span>Owner CMS</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[var(--dp-text)]">{activeLabel}</span>
            </div>
          </div>
          <AppLink
            to="/"
            className="text-[13px] font-semibold text-[var(--dp-berry-dark)] hover:underline whitespace-nowrap"
          >
            View Live Website
          </AppLink>
        </header>

        <main className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {toast ? (
            <div
              role="status"
              className={`flex items-center justify-between px-4 py-3 rounded-[10px] border text-[13px] font-medium ${
                toast.type === 'success'
                  ? 'bg-[var(--dp-success-soft)] border-[var(--dp-success)]/30 text-[var(--dp-success)]'
                  : 'bg-[var(--dp-error-soft)] border-[var(--dp-error)]/30 text-[var(--dp-error)]'
              }`}
            >
              <span>{toast.text}</span>
              <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          {tab === 'overview' && overview ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'New Enquiries',
                    value: overview.counts.newEnquiries,
                    sub: `${overview.counts.totalEnquiries} total records`,
                    target: 'enquiries' as AdminTab,
                  },
                  {
                    label: 'Call & WhatsApp Clicks (today)',
                    value: overview.contactClicks.todayTotal,
                    sub: `${overview.contactClicks.todayCall} calls · ${overview.contactClicks.todayWhatsapp} WhatsApp`,
                    target: 'contact-analytics' as AdminTab,
                  },
                  {
                    label: 'Published Spaces & Events',
                    value: overview.counts.publishedSpaces + overview.counts.publishedEvents,
                    sub: `${overview.counts.publishedSpaces} spaces · ${overview.counts.publishedEvents} events`,
                    target: 'spaces' as AdminTab,
                  },
                  {
                    label: 'Published Gallery Photos',
                    value: overview.counts.publishedMedia,
                    sub: `${overview.counts.sampleMediaCount} illustrative samples`,
                    target: 'media' as AdminTab,
                  },
                  {
                    label: 'Journal & Backups',
                    value: overview.counts.publishedBlogs,
                    sub: `${overview.counts.draftBlogs} drafts · ${overview.counts.backupCount} backups`,
                    target: 'seo' as AdminTab,
                  },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => setTab(card.target)}
                    className="bg-white rounded-[12px] border border-[var(--dp-border)] p-5 text-left hover:border-[var(--dp-border-strong)] transition-colors cursor-pointer"
                  >
                    <p className="text-[12px] font-semibold text-[var(--dp-text-muted)]">
                      {card.label}
                    </p>
                    <p className="mt-2 font-mono tabular-nums text-[30px] font-semibold text-[var(--dp-text)]">
                      {card.value}
                    </p>
                    <p className="mt-1 text-[12px] text-[var(--dp-text-secondary)]">{card.sub}</p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold">Recent Event Enquiries</h2>
                    <button
                      type="button"
                      onClick={() => setTab('enquiries')}
                      className="text-[13px] font-semibold text-[var(--dp-berry-dark)] hover:underline cursor-pointer"
                    >
                      Open CRM
                    </button>
                  </div>
                  {overview.recentEnquiries.length === 0 ? (
                    <p className="text-[13px] text-[var(--dp-text-muted)] py-6">
                      No enquiries submitted yet. Submissions from `/book-now` and `/contact` appear
                      here immediately.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--dp-border)]">
                      {overview.recentEnquiries.map((e) => (
                        <div key={e.id} className="py-3 flex items-center justify-between text-[13px]">
                          <div>
                            <p className="font-semibold text-[var(--dp-text)]">{e.name}</p>
                            <p className="text-[var(--dp-text-muted)]">
                              {e.eventType} · <span className="font-mono">{e.mobile}</span>
                            </p>
                          </div>
                          <span className="uppercase text-[11px] font-semibold text-[var(--dp-berry-dark)]">
                            {e.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-3 text-[13px]">
                  <h2 className="text-base font-semibold">System &amp; Readiness Notes</h2>
                  <p className="text-[var(--dp-text-secondary)]">
                    Media Backend: <strong>{overview.storage.mediaBackend}</strong>
                  </p>
                  <p className="text-[var(--dp-text-secondary)]">
                    JSON Repository: <strong>Atomic &amp; Schema-Validated</strong>
                  </p>
                  {overview.counts.sampleMediaCount > 0 ? (
                    <div className="p-3 rounded-[9px] bg-[var(--dp-warning-soft)] text-[var(--dp-warning)]">
                      {overview.counts.sampleMediaCount} gallery photographs are marked as
                      illustrative samples. Upload actual Dev Palace photographs in{' '}
                      <button
                        type="button"
                        onClick={() => setTab('media')}
                        className="underline font-semibold cursor-pointer"
                      >
                        Media &amp; Gallery
                      </button>
                      .
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {tab === 'enquiries' ? (
            <EnquiryCrmModule
              apiFetch={apiFetch}
              token={token}
              onSaved={notifySaved}
              onError={notifyError}
            />
          ) : null}
          {tab === 'contact-analytics' ? (
            <ContactAnalyticsModule
              apiFetch={apiFetch}
              token={token}
              onError={notifyError}
            />
          ) : null}
          {tab === 'pages' ? (
            <PagesAndFaqsEditor apiFetch={apiFetch} onSaved={notifySaved} />
          ) : null}
          {tab === 'spaces' ? (
            <SpacesAndEventsEditor apiFetch={apiFetch} onSaved={notifySaved} />
          ) : null}
          {tab === 'media' && token ? (
            <AdminMediaLibrary
              apiFetch={apiFetch}
              token={token}
              onSaved={notifySaved}
              onError={notifyError}
            />
          ) : null}
          {tab === 'blogs' ? (
            <BlogCmsEditor apiFetch={apiFetch} onSaved={notifySaved} onError={notifyError} />
          ) : null}
          {tab === 'settings' ? (
            <BusinessContactSettingsModule
              apiFetch={apiFetch}
              onSaved={notifySaved}
              onError={notifyError}
            />
          ) : null}
          {tab === 'seo' ? (
            <SeoBackupsAuditModule
              apiFetch={apiFetch}
              onSaved={notifySaved}
              onError={notifyError}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}