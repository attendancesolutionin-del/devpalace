'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, MessageCircle, MonitorSmartphone, Phone, RefreshCw, TrendingUp } from 'lucide-react';
import { useOptionalLanguage } from '../../lib/i18n';
import type { Language } from '../../lib/language';
import {
  CONTACT_CTA_COPY,
  CONTACT_CTA_KIND_LABELS,
  CONTACT_CTA_STATUS_COPY,
  contactCtaPageLabel,
} from '../../lib/contact-analytics-copy';
import type { ContactCtaKind } from '../../lib/shared/schemas';

type ApiFetch = <T,>(url: string, opts?: RequestInit) => Promise<T>;

const RANGES: Array<{ id: string; label: { en: string; hi: string } }> = [
  { id: 'today', label: { en: 'Today', hi: 'आज' } },
  { id: '7d', label: { en: '7 days', hi: '7 दिन' } },
  { id: '30d', label: { en: '30 days', hi: '30 दिन' } },
  { id: '90d', label: { en: '90 days', hi: '90 दिन' } },
  { id: '365d', label: { en: '1 year', hi: '1 वर्ष' } },
];

interface ContactCtaEventRow {
  id: string;
  kind: ContactCtaKind;
  pageSlug: string;
  language: Language;
  device: 'mobile' | 'desktop' | 'tablet' | 'unknown';
  createdAt: string;
}

interface ContactCtaPayload {
  range: string;
  windowDays: number;
  generatedAt: string;
  totals: { call: number; whatsapp: number; total: number };
  today: { call: number; whatsapp: number; total: number };
  days: Array<{ date: string; call: number; whatsapp: number; total: number }>;
  pages: Array<{ pageSlug: string; call: number; whatsapp: number; total: number; lastAt: string }>;
  languages: { en: number; hi: number };
  devices: { mobile: number; desktop: number; tablet: number; unknown: number };
  hours: number[];
  recent: ContactCtaEventRow[];
}

/** "12 Feb 2026, 6:42 pm" in India Standard Time, for the owner's own log. */
function formatIstStamp(iso: string, language: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

function dayLabel(dayKey: string, language: Language): string {
  const date = new Date(`${dayKey}T00:00:00.000Z`);
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
  }).format(date);
}

function relativeTime(iso: string, language: Language): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return '';
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return language === 'hi' ? 'अभी' : 'just now';
  if (minutes < 60) return language === 'hi' ? `${minutes} मिनट पहले` : `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return language === 'hi' ? `${hours} घंटे पहले` : `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return language === 'hi' ? `${days} दिन पहले` : `${days} d ago`;
  return language === 'hi' ? `${Math.floor(days / 30)} महीने पहले` : `${Math.floor(days / 30)} mo ago`;
}

const DEVICE_COPY: Record<Language, Record<'mobile' | 'desktop' | 'tablet' | 'unknown', string>> = {
  en: { mobile: 'Mobile', desktop: 'Desktop', tablet: 'Tablet', unknown: 'Unknown' },
  hi: { mobile: 'मोबाइल', desktop: 'कंप्यूटर', tablet: 'टैबलेट', unknown: 'अज्ञात' },
};

export function ContactAnalyticsModule({
  apiFetch,
  token,
  onError,
}: {
  apiFetch: ApiFetch;
  token: string | null;
  onError: (message: string) => void;
}) {
  // The admin workspace renders outside LanguageProvider, so mirror the public
  // site's selected language when it is available and fall back to English.
  const language = useOptionalLanguage()?.language ?? 'en';
  const copy = CONTACT_CTA_COPY[language];
  const status = CONTACT_CTA_STATUS_COPY[language];
  const kindLabels = CONTACT_CTA_KIND_LABELS[language];
  const devices = DEVICE_COPY[language];

  const [range, setRange] = useState('30d');
  const [pageFilter, setPageFilter] = useState('all');
  const [kindFilter, setKindFilter] = useState<'all' | ContactCtaKind>('all');
  const [payload, setPayload] = useState<ContactCtaPayload | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await apiFetch<ContactCtaPayload>(`/api/admin/contact-cta?range=${range}`);
      setPayload(data);
    } catch {
      onError(copy.error);
    } finally {
      setLoading(false);
    }
  }, [apiFetch, token, range, copy.error, onError]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredRecent = useMemo(() => {
    const rows = payload?.recent ?? [];
    return rows.filter(
      (row) =>
        (pageFilter === 'all' || row.pageSlug === pageFilter) &&
        (kindFilter === 'all' || row.kind === kindFilter),
    );
  }, [payload, pageFilter, kindFilter]);

  const handleExport = useCallback(() => {
    if (!token) return;
    const days = range === 'today' ? 1 : Number(range.replace('d', '')) || 90;
    fetch(`/api/admin/contact-cta/export.csv?days=${days}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('export failed');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `dev-palace-contact-clicks-${days}d.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      })
      .catch(() => onError(status.exportFailed));
  }, [token, range, onError, status.exportFailed]);

  const days = payload?.days ?? [];
  const maxDay = Math.max(1, ...days.map((day) => day.total));
  const busiestDay = days.reduce<number>((best, day) => Math.max(best, day.total), 0);
  const trendBadge =
    payload && payload.totals.total > 0
      ? `${language === 'hi' ? 'सबसे व्यस्त दिन' : 'Busiest day'}: ${busiestDay} ${language === 'hi' ? 'क्लिक' : 'clicks'}`
      : status.noClicks;

  return (
    <div className="space-y-5">
      <header className="bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-[var(--dp-text)]">{copy.title}</h1>
            <p className="mt-1 text-[13px] text-[var(--dp-text-secondary)] max-w-2xl leading-[1.6]">
              {copy.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[9px] border border-[var(--dp-border)] bg-white text-[12.5px] font-semibold text-[var(--dp-text)] hover:border-[var(--dp-border-strong)] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {status.heading}
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[9px] border border-[var(--dp-border)] bg-white text-[12.5px] font-semibold text-[var(--dp-berry-dark)] hover:border-[var(--dp-border-strong)] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {status.exportCsv}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`min-h-[32px] px-3 rounded-full border text-[12.5px] font-semibold transition-colors cursor-pointer ${
                range === item.id
                  ? 'border-[var(--dp-berry-dark)] bg-[var(--dp-berry-dark)] text-white'
                  : 'border-[var(--dp-border)] bg-white text-[var(--dp-text-secondary)] hover:border-[var(--dp-border-strong)]'
              }`}
            >
              {item.label[language]}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: kindLabels.call,
            value: payload?.totals.call ?? 0,
            sub: `${payload?.today.call ?? 0} ${language === 'hi' ? 'आज' : 'today'}`,
            icon: Phone,
            tone: 'text-[var(--dp-berry-dark)]',
          },
          {
            label: kindLabels.whatsapp,
            value: payload?.totals.whatsapp ?? 0,
            sub: `${payload?.today.whatsapp ?? 0} ${language === 'hi' ? 'आज' : 'today'}`,
            icon: MessageCircle,
            tone: 'text-[#0B5B3A]',
          },
          {
            label: range === 'today' ? RANGES[0].label[language] : `${payload?.windowDays ?? 0}-day ${language === 'hi' ? 'कुल' : 'total'}`,
            value: payload?.totals.total ?? 0,
            sub: `${payload?.pages.length ?? 0} ${language === 'hi' ? 'पेजों से' : 'pages'} · ${payload?.languages.hi ?? 0}${language === 'hi' ? ' हिंदी' : ' HI'}`,
            icon: TrendingUp,
            tone: 'text-[var(--dp-text)]',
          },
          {
            label: status.deviceHeading,
            value: payload?.devices.mobile ?? 0,
            sub: `${language === 'hi' ? 'मोबाइल' : 'mobile'} · ${payload?.devices.desktop ?? 0} ${language === 'hi' ? 'डेस्कटॉप' : 'desktop'}`,
            icon: MonitorSmartphone,
            tone: 'text-[var(--dp-text)]',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-[12px] border border-[var(--dp-border)] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold text-[var(--dp-text-muted)]">{card.label}</p>
                <Icon className={`w-4 h-4 ${card.tone}`} />
              </div>
              <p className="mt-2 font-mono tabular-nums text-[28px] font-semibold text-[var(--dp-text)]">
                {card.value}
              </p>
              <p className="mt-1 text-[12px] text-[var(--dp-text-secondary)]">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <section className="bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--dp-text)]">{status.dailyHeading}</h2>
          <span className="text-[12px] text-[var(--dp-text-muted)]">{status.dailyDescription}</span>
        </div>
        {days.length === 0 || payload?.totals.total === 0 ? (
          <p className="py-6 text-[13px] text-[var(--dp-text-muted)]">{status.emptyPrompt}</p>
        ) : (
          <div className="overflow-x-auto pb-1">
            <div className="flex items-end gap-[3px] min-h-[132px]">
              {days.map((day) => (
                <div key={day.date} className="flex-1 min-w-[6px] flex flex-col items-center gap-1">
                  <div
                    title={`${dayLabel(day.date, language)} — ${day.call} ${kindLabels.call} · ${day.whatsapp} ${kindLabels.whatsapp}`}
                    className="w-full flex flex-col justify-end"
                    style={{ height: 108 }}
                  >
                    <div
                      className="w-full rounded-t-[3px] bg-[#25D366]"
                      style={{ height: `${Math.round((day.whatsapp / maxDay) * 108)}px` }}
                    />
                    <div
                      className="w-full bg-[var(--dp-berry-dark)]"
                      style={{ height: `${Math.round((day.call / maxDay) * 108)}px` }}
                    />
                  </div>
                  {days.length <= 31 ? (
                    <span className="text-[9.5px] text-[var(--dp-text-muted)] whitespace-nowrap">
                      {dayLabel(day.date, language)}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-4 text-[11.5px] text-[var(--dp-text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[var(--dp-berry-dark)]" /> {kindLabels.call}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#25D366]" /> {kindLabels.whatsapp}
          </span>
          <span className="ml-auto">{trendBadge}</span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-3">
          <h2 className="text-base font-semibold text-[var(--dp-text)]">{status.pageFilter}</h2>
          <p className="text-[12px] text-[var(--dp-text-muted)]">{status.pageFilterLabel}</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setPageFilter('all')}
              className={`min-h-[30px] px-3 rounded-full border text-[12px] font-semibold transition-colors cursor-pointer ${
                pageFilter === 'all'
                  ? 'border-[var(--dp-berry-dark)] bg-[var(--dp-berry-dark)] text-white'
                  : 'border-[var(--dp-border)] bg-white text-[var(--dp-text-secondary)] hover:border-[var(--dp-border-strong)]'
              }`}
            >
              {status.allPages}
            </button>
            {(payload?.pages ?? []).map((page) => (
              <button
                key={page.pageSlug}
                type="button"
                onClick={() => setPageFilter(page.pageSlug)}
                className={`min-h-[30px] px-3 rounded-full border text-[12px] font-semibold transition-colors cursor-pointer ${
                  pageFilter === page.pageSlug
                    ? 'border-[var(--dp-berry-dark)] bg-[var(--dp-berry-dark)] text-white'
                    : 'border-[var(--dp-border)] bg-white text-[var(--dp-text-secondary)] hover:border-[var(--dp-border-strong)]'
                }`}
              >
                {contactCtaPageLabel(page.pageSlug, language)} ({page.total})
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-[var(--dp-border)] space-y-2">
            <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--dp-text-muted)]">
              <span>{language === 'hi' ? 'कहाँ से क्लिक हुआ' : 'Where taps came from'}</span>
              <span>{language === 'hi' ? 'कॉल / व्हाट्सऐप' : 'call / whatsapp'}</span>
            </div>
            {(payload?.pages ?? []).length === 0 ? (
              <p className="text-[13px] text-[var(--dp-text-muted)] py-2">{status.noClicks}</p>
            ) : (
              <ul className="divide-y divide-[var(--dp-border)]">
                {(payload?.pages ?? []).slice(0, 10).map((page) => (
                  <li key={page.pageSlug} className="py-2 flex items-center justify-between gap-3 text-[13px]">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--dp-text)] truncate">
                        {contactCtaPageLabel(page.pageSlug, language)}
                      </p>
                      <p className="text-[11.5px] text-[var(--dp-text-muted)] font-mono truncate">
                        {page.pageSlug}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono tabular-nums font-semibold text-[var(--dp-text)]">
                        {page.call} / {page.whatsapp}
                      </p>
                      <p className="text-[11px] text-[var(--dp-text-muted)]">
                        {relativeTime(page.lastAt, language)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="lg:col-span-7 bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--dp-text)]">{status.recentHeading}</h2>
            <span className="text-[12px] text-[var(--dp-text-muted)]">{status.recentDescription}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'call', 'whatsapp'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`min-h-[30px] px-3 rounded-full border text-[12px] font-semibold transition-colors cursor-pointer ${
                  kindFilter === kind
                    ? 'border-[var(--dp-berry-dark)] bg-[var(--dp-berry-dark)] text-white'
                    : 'border-[var(--dp-border)] bg-white text-[var(--dp-text-secondary)] hover:border-[var(--dp-border-strong)]'
                }`}
              >
                {kind === 'all' ? status.kindAll : kindLabels[kind]}
              </button>
            ))}
          </div>
          {filteredRecent.length === 0 ? (
            <p className="py-6 text-[13px] text-[var(--dp-text-muted)]">{status.noClicks}</p>
          ) : (
            <ul className="divide-y divide-[var(--dp-border)] max-h-[520px] overflow-y-auto">
              {filteredRecent.map((row) => (
                <li key={row.id} className="py-2.5 flex items-start gap-3 text-[13px]">
                  <span
                    className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      row.kind === 'call' ? 'bg-[var(--dp-berry-dark)]/10 text-[var(--dp-berry-dark)]' : 'bg-[#25D366]/15 text-[#0B5B3A]'
                    }`}
                  >
                    {row.kind === 'call' ? <Phone className="w-3.5 h-3.5" /> : <MessageCircle className="w-3.5 h-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--dp-text)]">
                      {kindLabels[row.kind]}
                      <span className="ml-1.5 font-normal text-[var(--dp-text-muted)]">
                        · {contactCtaPageLabel(row.pageSlug, language)}
                      </span>
                    </p>
                    <p className="text-[12px] text-[var(--dp-text-secondary)]">
                      {formatIstStamp(row.createdAt, language)} · {relativeTime(row.createdAt, language)}
                    </p>
                    <p className="text-[11.5px] text-[var(--dp-text-muted)] font-mono truncate">
                      {row.pageSlug} · {row.language === 'hi' ? (language === 'hi' ? 'हिंदी' : 'Hindi') : language === 'hi' ? 'अंग्रेज़ी' : 'English'} · {devices[row.device]}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="text-[12px] text-[var(--dp-text-muted)] leading-[1.6]">{status.details}</p>
    </div>
  );
}

