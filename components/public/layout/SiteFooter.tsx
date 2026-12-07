'use client';

import React from 'react';
import { Facebook, Instagram, Navigation, Youtube } from 'lucide-react';
import { AppLink } from '../../../lib/app-nav';
import { getVenueDirectionsUrl } from '../ui/BrandUi';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  normalizePageSlug,
  resolveWhatsAppNumber,
  trackContactCta,
} from '../../../lib/whatsapp';
import { contactCtaPageLabel } from '../../../lib/contact-analytics-copy';
import { useRouter } from '../../../lib/app-nav';
import { useLanguage } from '../../../lib/i18n';
import { getSiteCopy, getVenueLandmark } from '../../../lib/site-copy';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

const linkClass = 'hover:text-[var(--event-accent-text)] transition-colors';

export function SiteFooter({ data }: { data: PublicSiteBootstrap }) {
  const { business, contact, pages } = data;
  const { language } = useLanguage();
  const copy = getSiteCopy(language);
  const isHindi = language === 'hi';
  const footer = copy.footer;
  const directionsUrl = getVenueDirectionsUrl(business);
  const { pathname } = useRouter();
  const pageSlug = normalizePageSlug(pathname);
  const whatsappHref = buildWhatsAppUrl(
    resolveWhatsAppNumber(contact),
    buildGeneralWhatsAppMessage(business.brandName, language, {
      pageSlug,
      pageLabel: contactCtaPageLabel(pageSlug, language),
    }),
  );
  const onCallClick = () => trackContactCta('call', language, pageSlug);
  const onWhatsappClick = () => trackContactCta('whatsapp', language, pageSlug);
  const displayLandmark = getVenueLandmark(
    language,
    business.landmark || `${business.city}, ${business.state}`,
  );
  const socialLinks = [
    { href: contact.instagramUrl, label: 'Instagram', Icon: Instagram },
    { href: contact.facebookUrl, label: 'Facebook', Icon: Facebook },
    { href: contact.youtubeUrl, label: 'YouTube', Icon: Youtube },
  ].filter((item) => Boolean(item.href));

  return (
    <footer
      style={{
        backgroundColor: 'var(--event-footer-bg)',
        borderColor: 'var(--event-header-border)',
        color: 'var(--event-footer-text)',
      }}
      className="border-t transition-colors duration-300"
    >
      <div className="dp-container py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand summary */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3">
            <AppLink
              to="/"
              className="font-display text-[28px] font-semibold tracking-[0.03em] text-[var(--event-footer-heading)] inline-block"
            >
              {business.brandName}
            </AppLink>
            <p className="text-[14px] text-[var(--event-footer-muted)] max-w-md leading-[1.7]">
              {isHindi ? 'गोरखपुर का बैंक्वेट और सेलिब्रेशन वेन्यू' : business.descriptor}. {footer.summary}
            </p>
            {business.showEstablishedYear && business.establishedYear ? (
              <p className="text-[13px] text-[var(--event-accent-text)] font-medium">
                {footer.servingSince} {business.establishedYear}
              </p>
            ) : null}
            {socialLinks.length > 0 ? (
              <ul className="flex items-center gap-2 pt-1">
                {socialLinks.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${business.brandName} on ${label}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--event-header-border)] text-[var(--event-footer-muted)] hover:text-[var(--event-accent-text)] hover:border-[var(--event-accent-text)] transition-colors"
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* Explore links */}
          <nav aria-label={footer.exploreHeading} className="lg:col-span-2 space-y-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--event-footer-heading)]">
              {footer.exploreHeading}
            </h2>
            <ul className="space-y-2 text-[14px]">
              <li>
                <AppLink to="/banquet-spaces" className={linkClass}>
                  {footer.spaces}
                </AppLink>
              </li>
              <li>
                <AppLink to="/gallery" className={linkClass}>
                  {footer.gallery}
                </AppLink>
              </li>
              <li>
                <AppLink to="/facilities" className={linkClass}>
                  {footer.facilities}
                </AppLink>
              </li>
              {pages.catering.enabled ? (
                <li>
                  <AppLink to="/catering" className={linkClass}>
                    {footer.catering}
                  </AppLink>
                </li>
              ) : null}
              <li>
                <AppLink to="/blog" className={linkClass}>
                  {footer.journal}
                </AppLink>
              </li>
            </ul>
          </nav>

          {/* Celebration landing pages */}
          <nav aria-label={footer.celebrationsHeading} className="lg:col-span-3 space-y-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--event-footer-heading)]">
              {footer.celebrationsHeading}
            </h2>
            <ul className="space-y-2 text-[14px]">
              <li>
                <AppLink to="/wedding-venue-in-gorakhpur" className={linkClass}>
                  {footer.wedding}
                </AppLink>
              </li>
              <li>
                <AppLink to="/haldi-ceremony-in-gorakhpur" className={linkClass}>
                  {footer.haldi}
                </AppLink>
              </li>
              <li>
                <AppLink to="/mehndi-ceremony-in-gorakhpur" className={linkClass}>
                  {footer.mehndi}
                </AppLink>
              </li>
              <li>
                <AppLink to="/sangeet-night-in-gorakhpur" className={linkClass}>
                  {footer.sangeet}
                </AppLink>
              </li>
              <li>
                <AppLink to="/birthday-party-venue-in-gorakhpur" className={linkClass}>
                  {footer.birthday}
                </AppLink>
              </li>
              <li>
                <AppLink to="/sagayi-engagement-venue-in-gorakhpur" className={linkClass}>
                  {footer.sagayi}
                </AppLink>
              </li>
              <li>
                <AppLink to="/anniversary-party-venue-in-gorakhpur" className={linkClass}>
                  {footer.anniversary}
                </AppLink>
              </li>
              <li>
                <AppLink to="/party-hall-in-gorakhpur" className={linkClass}>
                  {footer.party}
                </AppLink>
              </li>
              <li>
                <AppLink to="/banquet-hall-in-khorabar-gorakhpur" className={linkClass}>
                  {footer.khorabar}
                </AppLink>
              </li>
            </ul>
          </nav>

          {/* Contact & Location (verified fields only) */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--event-footer-heading)]">
              {footer.contactHeading}
            </h2>
            <div className="space-y-2 text-[14px] leading-[1.65]">
              {business.addressVerified && business.streetAddress ? (
                <p>
                  {business.streetAddress}
                  {business.pinCode ? ` - ${business.pinCode}` : ''}, {business.city},{' '}
                  {business.state}
                </p>
              ) : (
                <p>{displayLandmark}</p>
              )}

              {contact.displayPhone ? (
                <p>
                  {footer.enquiryNumber}:{' '}
                  {contact.showCallButton && contact.callablePhone ? (
                    <a
                      href={`tel:${contact.callablePhone}`}
                      onClick={onCallClick}
                      className="text-[var(--event-accent-text)] font-medium hover:underline"
                    >
                      {contact.displayPhone}
                    </a>
                  ) : (
                    <span className="text-[var(--event-footer-heading)] font-medium">
                      {contact.displayPhone}
                    </span>
                  )}
                </p>
              ) : null}

              {whatsappHref ? (
                <p>
                  <a
                    href={whatsappHref}
                    onClick={onWhatsappClick}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[var(--event-accent-text)] font-medium hover:underline"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>{footer.whatsapp}</span>
                  </a>
                </p>
              ) : null}

              {contact.email ? (
                <p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-[var(--event-accent-text)] hover:underline"
                  >
                    {contact.email}
                  </a>
                </p>
              ) : null}

              {contact.openingHours ? (
                <p className="text-[13px] text-[var(--event-footer-muted)]">{contact.openingHours}</p>
              ) : null}

              <p className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--event-accent-text)] font-semibold hover:underline"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{footer.directions}</span>
                </a>
                <AppLink
                  to="/book-now"
                  className="text-[var(--event-accent-text)] font-semibold hover:underline"
                >
                  {footer.sendEnquiry}
                </AppLink>
              </p>
            </div>
          </div>
        </div>

        <div
          style={{ borderColor: 'var(--event-header-border)' }}
          className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[var(--event-footer-muted)]"
        >
          <p>
            © {new Date().getFullYear()} {business.brandName},{' '}
            {isHindi ? 'खोराबर, गोरखपुर' : business.city}. {footer.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <AppLink to="/privacy-policy" className="hover:text-[var(--event-footer-heading)]">
              {footer.privacy}
            </AppLink>
            <AppLink to="/terms-and-conditions" className="hover:text-[var(--event-footer-heading)]">
              {footer.terms}
            </AppLink>
            <AppLink to="/contact" className="hover:text-[var(--event-footer-heading)]">
              {footer.contact}
            </AppLink>
            <AppLink to="/admin" className="hover:text-[var(--event-accent-text)] font-medium transition-colors">
              {footer.admin}
            </AppLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
