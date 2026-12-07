'use client'

import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { AppLink, useRouter } from '../../../lib/app-nav';
import { useLanguage } from '../../../lib/i18n';
import { getSiteCopy } from '../../../lib/site-copy';
import { getTranslatedSpace } from '../../../lib/spaces-hi';
import {
  buildEnquiryWhatsAppMessage,
  buildWhatsAppUrl,
  formatEnquiryDate,
  normalizePageSlug,
  trackContactCta,
} from '../../../lib/whatsapp';
import type {
  EventOffering,
  EventThemeKey,
  PageContent,
  VenueSpace,
} from '../../../lib/shared/schemas';

const EVENT_LABELS_HI: Record<EventThemeKey, string> = {
  wedding: 'विवाह / शादी',
  engagement: 'सगाई',
  haldi: 'हल्दी',
  mehndi: 'मेहंदी',
  sangeet: 'संगीत',
  birthday: 'जन्मदिन',
  anniversary: 'वर्षगाँठ',
  reception: 'स्वागत समारोह',
  'baby-shower': 'शिशु स्वागत',
  corporate: 'कॉर्पोरेट कार्यक्रम',
  party: 'पार्टी एवं मिलन',
};

function SummaryRow({ label, value }: { label: string; value?: string }) {
  if (!value || !value.trim()) return null;
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4C6B58]">
        {label}
      </dt>
      <dd className="mt-0.5 break-words text-[13.5px] font-medium leading-[1.5] text-[#163626]">
        {value}
      </dd>
    </div>
  );
}

export function EnquiryForm({
  spaces,
  events,
  pages,
  defaultEventType = '',
  defaultVenuePreference = '',
  compact = false,
  heroCard = false,
  whatsappNumber = '',
  venueName = 'DEV PALACE',
  autoOpenWhatsApp = false,
}: {
  spaces: VenueSpace[];
  events: EventOffering[];
  pages: PageContent;
  defaultEventType?: string;
  defaultVenuePreference?: string;
  compact?: boolean;
  heroCard?: boolean;
  whatsappNumber?: string;
  venueName?: string;
  autoOpenWhatsApp?: boolean;
}) {
  const { language } = useLanguage();
  const copy = getSiteCopy(language).form;
  const { pathname } = useRouter();
  const pageSlug = normalizePageSlug(pathname);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState(
    defaultEventType || events[0]?.title || 'Wedding / Marriage Ceremony',
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [venuePreference, setVenuePreference] = useState(defaultVenuePreference);
  const [cateringPreference, setCateringPreference] = useState('');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [whatsappHref, setWhatsappHref] = useState('');

  const submissionToken = useMemo(() => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `sub_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg(copy.errorName);
      return;
    }
    // Mirrors MOBILE_PATTERN in lib/shared/schemas.ts — must accept 7–15 digits.
    if (!/^(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+]?[0-9][0-9+\-\s()]{6,19}$/.test(mobile.trim())) {
      setErrorMsg(copy.errorMobile);
      return;
    }
    if (!consentAccepted) {
      setErrorMsg(copy.errorConsent);
      return;
    }

    const enquiry = {
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      eventType,
      preferredDate,
      guestCount: guestCount.trim(),
      venuePreference,
      cateringPreference: pages.catering.enabled ? cateringPreference : '',
      message: message.trim(),
    };

    // Build the WhatsApp message before hitting the API so the visitor can still
    // forward the enquiry if the network request is slow or unavailable.
    const waHref = buildWhatsAppUrl(
      whatsappNumber,
      buildEnquiryWhatsAppMessage({ ...enquiry, venueName, language, pageSlug }),
    );

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...enquiry,
          consentAccepted: true,
          website: websiteHoneypot,
          clientSubmissionId: submissionToken,
        }),
      });
      if (!res.ok) {
        setErrorMsg(res.status === 429 ? copy.errorRateLimit : copy.errorSubmit);
        return;
      }
      setSuccessMsg(copy.successBody);
      setWhatsappHref(waHref);
      // The enquiry is saved and the visitor is handed into WhatsApp; count it.
      if (waHref) trackContactCta('whatsapp', language, pageSlug);
      if (waHref && autoOpenWhatsApp) {
        // Pop-up blockers may reject this after the await above; the success panel
        // always keeps a visible "Send on WhatsApp" button as the fallback.
        try {
          window.open(waHref, '_blank', 'noopener,noreferrer');
        } catch {
          // Ignore blocked pop-ups.
        }
      }
    } catch {
      setErrorMsg(copy.errorNetwork);
    } finally {
      setSubmitting(false);
    }
  }

  if (successMsg) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[16px] border border-[var(--dp-success)]/35 bg-[var(--dp-success-soft)] p-5 sm:p-7 space-y-4 text-[#163626]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="w-6 h-6 text-[var(--dp-success)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h3 className="font-display text-[22px] sm:text-2xl font-semibold text-[#163626]">
              {copy.successTitle}
            </h3>
            <p className="mt-2 text-[14px] sm:text-[15px] leading-[1.65] text-[#274B38]">
              {successMsg}
            </p>
          </div>
        </div>

        {whatsappHref ? (
          <div className="rounded-[14px] border border-[#1F9D55]/25 bg-white/75 p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25D366]/18 text-[#128C7E]">
                <WhatsAppIcon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#3D6B52]">
                  {copy.whatsappSummary}
                </p>
                <p className="truncate text-[13px] font-medium text-[#274B38]">
                  {name} · {eventType}
                </p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 border-t border-[#1F9D55]/15 pt-4">
              <SummaryRow label={copy.fullName} value={name} />
              <SummaryRow label={copy.mobile} value={mobile} />
              <SummaryRow label={copy.email} value={email} />
              <SummaryRow label={copy.occasion} value={eventType} />
              <SummaryRow label={copy.preferredDate} value={formatEnquiryDate(preferredDate)} />
              <SummaryRow label={copy.approximateGuests} value={guestCount} />
              <SummaryRow label={copy.spacePreference} value={venuePreference} />
              {pages.catering.enabled ? (
                <SummaryRow label={copy.cateringEnquiry} value={cateringPreference} />
              ) : null}
            </dl>
            {message.trim() ? (
              <div className="mt-3 border-t border-[#1F9D55]/15 pt-3">
                <SummaryRow label={copy.additionalNotes} value={message} />
              </div>
            ) : null}

            <a
              href={whatsappHref}
              onClick={() => trackContactCta('whatsapp', language, pageSlug)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2.5 min-h-[50px] px-6 py-3 rounded-full bg-[#25D366] text-[#06301A] text-[15px] font-semibold shadow-[0_6px_18px_rgba(37,211,102,0.28)] hover:bg-[#1FBE5B] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>{copy.sendOnWhatsapp}</span>
            </a>
            <p className="mt-2 text-[11.5px] leading-[1.6] text-[#4C6B58]">
              {copy.whatsappSendNote}
            </p>
          </div>
        ) : null}

        <div className="pt-1 flex flex-wrap gap-4 text-[14px]">
          <button
            type="button"
            onClick={() => {
              setSuccessMsg(null);
              setWhatsappHref('');
              setName('');
              setMobile('');
              setEmail('');
              setPreferredDate('');
              setGuestCount('');
              setMessage('');
              setConsentAccepted(false);
            }}
            className="font-semibold text-[var(--dp-berry-dark)] hover:underline cursor-pointer"
          >
            {copy.submitAnother}
          </button>
          <AppLink to="/banquet-spaces" className="text-[#274B38] hover:underline">
            {copy.exploreSpaces}
          </AppLink>
        </div>
      </div>
    );
  }

  const inputCls = heroCard
    ? 'w-full min-h-[42px] px-3 py-2 rounded-[8px] border border-[var(--event-border)] bg-[var(--event-input-bg)] text-[14px] text-[var(--event-input-text)] placeholder:text-[var(--event-input-placeholder)] focus:border-[var(--event-focus)] focus:outline-none transition-colors'
    : 'w-full min-h-[46px] px-3.5 py-2.5 rounded-[9px] border border-[var(--event-border)] bg-[var(--event-input-bg)] text-[15px] text-[var(--event-input-text)] placeholder:text-[var(--event-input-placeholder)] focus:border-[var(--event-focus)] focus:outline-none transition-colors';
  const labelCls = heroCard
    ? 'block text-[12px] font-semibold text-[var(--event-text)] mb-1'
    : 'block text-[13px] font-semibold text-[var(--event-text)] mb-1.5';
  const twoColCls = compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2';

  return (
    <form onSubmit={handleSubmit} noValidate className={heroCard ? 'space-y-3.5' : 'space-y-5'}>
      {!heroCard ? (
        <div className="rounded-[12px] dp-card-ceremony border border-[var(--event-border)] px-4 py-3 text-[13px] text-[var(--event-text-secondary)]">
          {copy.noticePrefix}{' '}
          <strong className="text-[var(--event-text)]">{copy.noticeStrong}</strong>
          {copy.noticeSuffix}
        </div>
      ) : null}

      {errorMsg ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-[var(--dp-error)]/35 bg-[var(--dp-error-soft)] px-3.5 py-2.5 text-[13px] text-[var(--dp-error)]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={heroCard ? 'dp-hero-website-field' : 'dp-website-field'}>Website</label>
        <input
          id={heroCard ? 'dp-hero-website-field' : 'dp-website-field'}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteHoneypot}
          onChange={(e) => setWebsiteHoneypot(e.target.value)}
        />
      </div>

      <div className={`grid ${twoColCls} gap-3.5`}>
        <div>
          <label htmlFor={heroCard ? 'hero-enq-name' : 'enq-name'} className={labelCls}>
            {copy.fullName} <span className="text-[var(--event-accent-text)]">*</span>
          </label>
          <input
            id={heroCard ? 'hero-enq-name' : 'enq-name'}
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={language === 'hi' ? 'आपका पूरा नाम' : 'Your full name'}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor={heroCard ? 'hero-enq-mobile' : 'enq-mobile'} className={labelCls}>
            {copy.mobile} <span className="text-[var(--event-accent-text)]">*</span>
          </label>
          <input
            id={heroCard ? 'hero-enq-mobile' : 'enq-mobile'}
            type="tel"
            required
            autoComplete="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder={copy.mobilePlaceholder}
            className={inputCls}
          />
        </div>
      </div>

      <div className={`grid ${twoColCls} gap-3.5`}>
        <div>
          <label htmlFor={heroCard ? 'hero-enq-event' : 'enq-event'} className={labelCls}>
            {copy.occasion} <span className="text-[var(--event-accent-text)]">*</span>
          </label>
          <select
            id={heroCard ? 'hero-enq-event' : 'enq-event'}
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className={inputCls}
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.title}>
                {language === 'hi' ? EVENT_LABELS_HI[ev.themeKey] ?? ev.title : ev.title}
              </option>
            ))}
            <option value="Family Gathering / Other">{copy.otherEvent}</option>
          </select>
        </div>

        <div>
          <label htmlFor={heroCard ? 'hero-enq-date' : 'enq-date'} className={labelCls}>
            {copy.preferredDate}{' '}
            <span className="text-[var(--event-text-muted)] font-normal">{copy.optional}</span>
          </label>
          <input
            id={heroCard ? 'hero-enq-date' : 'enq-date'}
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      <div className={`grid ${twoColCls} gap-3.5`}>
        <div>
          <label htmlFor={heroCard ? 'hero-enq-space' : 'enq-space'} className={labelCls}>
            {copy.spacePreference}{' '}
            <span className="text-[var(--event-text-muted)] font-normal">{copy.optional}</span>
          </label>
          <select
            id={heroCard ? 'hero-enq-space' : 'enq-space'}
            value={venuePreference}
            onChange={(e) => setVenuePreference(e.target.value)}
            className={inputCls}
          >
            <option value="">{copy.openRecommendations}</option>
            {spaces.map((sp) => (
              <option key={sp.id} value={sp.name}>
                {getTranslatedSpace(sp.id, language)?.name || sp.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={heroCard ? 'hero-enq-guests' : 'enq-guests'} className={labelCls}>
            {copy.approximateGuests}{' '}
            <span className="text-[var(--event-text-muted)] font-normal">{copy.optional}</span>
          </label>
          <input
            id={heroCard ? 'hero-enq-guests' : 'enq-guests'}
            type="text"
            inputMode="numeric"
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            placeholder={copy.guestsPlaceholder}
            className={inputCls}
          />
        </div>
      </div>

      {!heroCard ? (
        <>
          <div className={`grid grid-cols-1 ${pages.catering.enabled && !compact ? 'sm:grid-cols-2' : ''} gap-4`}>
            <div>
              <label htmlFor="enq-email" className={labelCls}>
                {copy.email}{' '}
                <span className="text-[var(--event-text-muted)] font-normal">{copy.optional}</span>
              </label>
              <input
                id="enq-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputCls}
              />
            </div>

            {pages.catering.enabled ? (
              <div>
                <label htmlFor="enq-catering" className={labelCls}>
                  {copy.cateringEnquiry}{' '}
                  <span className="text-[var(--event-text-muted)] font-normal">{copy.optional}</span>
                </label>
                <select
                  id="enq-catering"
                  value={cateringPreference}
                  onChange={(e) => setCateringPreference(e.target.value)}
                  className={inputCls}
                >
                  <option value="">{copy.discussWalkthrough}</option>
                  <option value="Vegetarian">{copy.vegetarian}</option>
                  <option value="Both Vegetarian & Non-Vegetarian">
                    {copy.bothMeals}
                  </option>
                </select>
              </div>
            ) : null}
          </div>

          <div>
            <label htmlFor="enq-message" className={labelCls}>
              {copy.additionalNotes}{' '}
              <span className="text-[var(--event-text-muted)] font-normal">{copy.optional}</span>
            </label>
            <textarea
              id="enq-message"
              rows={3}
              maxLength={1500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.messagePlaceholder}
              className={`${inputCls} min-h-[96px]`}
            />
          </div>
        </>
      ) : (
        <div>
          <label htmlFor="hero-enq-message" className={labelCls}>
            {copy.quickNotes}{' '}
            <span className="text-[var(--event-text-muted)] font-normal">{copy.optional}</span>
          </label>
          <input
            id="hero-enq-message"
            type="text"
            maxLength={400}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={copy.quickPlaceholder}
            className={inputCls}
          />
        </div>
      )}

      <label className="flex items-start gap-2.5 cursor-pointer text-[12px] sm:text-[13px] text-[var(--event-text-secondary)]">
        <input
          type="checkbox"
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
          style={{ accentColor: 'var(--event-btn)' }}
          className="mt-0.5 w-4 h-4 shrink-0"
        />
        <span>
          {copy.privacyPrefix}{' '}
          <AppLink to="/privacy-policy" className="text-[var(--event-accent-text)] font-medium underline">
            {copy.privacyPolicy}
          </AppLink>
          .
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className={`${
          heroCard ? 'w-full min-h-[46px]' : 'w-full sm:w-auto min-h-[50px]'
        } inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full text-[15px] font-semibold dp-btn-ceremony hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 transition-all duration-150 cursor-pointer`}
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>{copy.sending}</span>
          </>
        ) : (
          <span>{heroCard ? copy.submitHero : copy.submit}</span>
        )}
      </button>
    </form>
  );
}
