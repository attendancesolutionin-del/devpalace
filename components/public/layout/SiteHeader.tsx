'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { Menu, Phone, X } from 'lucide-react';
import { AppLink, useRouter } from '../../../lib/app-nav';
import { DP_EASE } from '../ui/MotionPrimitives';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { CELEBRATION_ROUTE_PATHS, NAV_ITEMS } from '../../../config/site';
import { useLanguage } from '../../../lib/i18n';
import { getSiteCopy } from '../../../lib/site-copy';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  normalizePageSlug,
  resolveWhatsAppNumber,
  trackContactCta,
} from '../../../lib/whatsapp';
import { contactCtaPageLabel } from '../../../lib/contact-analytics-copy';
import type { ContactSettings } from '../../../lib/shared/schemas';
import { LanguageSwitcher } from './LanguageSwitcher';

export function SiteHeader({
  brandName,
  contact,
}: {
  brandName: string;
  contact: ContactSettings;
}) {
  const { pathname } = useRouter();
  const { language } = useLanguage();
  const copy = getSiteCopy(language);
  const navLabel = (to: string) =>
    ({
      '/banquet-spaces': copy.nav.spaces,
      '/events': copy.nav.events,
      '/gallery': copy.nav.gallery,
      '/about': copy.nav.about,
      '/contact': copy.nav.contact,
    } as Record<string, string>)[to] ?? copy.nav.events;
  const callHref =
    contact.showCallButton && contact.callablePhone ? `tel:${contact.callablePhone}` : null;
  const pageSlug = normalizePageSlug(pathname);
  const pageLabel = contactCtaPageLabel(pageSlug, language);
  const whatsappHref = buildWhatsAppUrl(
    resolveWhatsAppNumber(contact),
    buildGeneralWhatsAppMessage(brandName, language, { pageSlug, pageLabel }),
  );
  // Contacts taps are counted for the owner; the link still opens instantly.
  const onCallClick = () => trackContactCta('call', language, pageSlug);
  const onWhatsappClick = () => trackContactCta('whatsapp', language, pageSlug);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  // The floating dock slides away while the visitor reads down the page and returns on
  // the first upward pixel, so it never covers content they are actively looking at.
  const [dockRetracted, setDockRetracted] = useState(false);
  const lastScrollY = useRef(0);
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const nextScrolled = latest > 18;
    setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

    const previous = lastScrollY.current;
    lastScrollY.current = latest;
    // Ignore rubber-band jitter and the few pixels of momentum at the page top.
    if (Math.abs(latest - previous) < 8) return;
    const nextRetracted = latest > 240 && latest > previous;
    setDockRetracted((prev) => (prev === nextRetracted ? prev : nextRetracted));
  });

  useEffect(() => {
    setMobileOpen(false);
    setDockRetracted(false);
    lastScrollY.current = 0;
    if (typeof window !== 'undefined') {
      setIsScrolled(window.scrollY > 18);
    }
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const showGlass = isScrolled || mobileOpen;
  const isDarkHeroTop = !showGlass;

  return (
    <>
    <header
      style={{
        backgroundColor: showGlass ? 'var(--event-header-bg)' : 'transparent',
        borderColor: showGlass ? 'var(--event-header-border)' : 'transparent',
        boxShadow: isScrolled ? 'var(--event-header-shadow)' : 'none',
      }}
      className={`fixed top-0 inset-x-0 z-40 border-b transition-all duration-300 ${
        showGlass ? 'dp-glass-nav backdrop-blur-[20px] backdrop-saturate-[1.65]' : ''
      }`}
    >
      <div className="dp-container h-[64px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <AppLink
          to="/"
          className={`font-display text-[17px] sm:text-[26px] font-semibold tracking-[0.03em] whitespace-nowrap shrink-0 transition-colors ${
            isDarkHeroTop
              ? 'text-[#FFFDF9] [text-shadow:0_1px_12px_rgba(10,4,8,0.68)]'
              : 'text-[var(--event-header-text)]'
          }`}
        >
          {brandName}
        </AppLink>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label={copy.header.primaryNav}
          className={`hidden lg:flex items-center gap-5 xl:gap-7 text-[14px] font-medium transition-colors ${
            isDarkHeroTop
              ? 'text-[#FBF5EF] [text-shadow:0_1px_10px_rgba(10,4,8,0.65)]'
              : 'text-[var(--event-header-muted)]'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isEventRoute =
              item.to === '/events' &&
              (CELEBRATION_ROUTE_PATHS.has(pathname) || pathname.startsWith('/events/'));
            const active =
              isEventRoute ||
              pathname === item.to ||
              (item.to !== '/' && pathname.startsWith(item.to + '/'));
            return (
              <AppLink
                key={item.to}
                to={item.to}
                className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                  active
                    ? isDarkHeroTop
                      ? 'text-[#F3D799] font-semibold'
                      : 'text-[var(--event-accent-text)] font-semibold'
                    : isDarkHeroTop
                    ? 'hover:text-white'
                    : 'hover:text-[var(--event-header-text)]'
                }`}
              >
                <span>{navLabel(item.to)}</span>
                {active ? (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={{ duration: 0.24, ease: DP_EASE }}
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                      isDarkHeroTop ? 'bg-[#E8C98C]' : 'bg-[var(--event-accent)]'
                    }`}
                    aria-hidden="true"
                  />
                ) : null}
              </AppLink>
            );
          })}
        </nav>

        {/*
          Zone 3: language control and mobile menu trigger only. Call and WhatsApp live
          in the sticky MobileContactBar on phones/tablets (lg:hidden) so the header
          never crowds, and stay here as a bare WhatsApp icon on desktop.
        */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {callHref ? (
            <a
              href={callHref}
              onClick={onCallClick}
              aria-label={`${copy.header.callNow} ${contact.displayPhone}`}
              title={`${copy.header.callNow} ${contact.displayPhone}`}
              style={{
                backgroundColor: isDarkHeroTop
                  ? 'rgba(26, 10, 16, 0.42)'
                  : 'var(--event-header-glass)',
                borderColor: isDarkHeroTop
                  ? 'rgba(232, 201, 140, 0.38)'
                  : 'var(--event-header-border)',
                color: isDarkHeroTop ? '#FFFDF9' : 'var(--event-header-text)',
              }}
              className="hidden lg:inline-flex items-center justify-center gap-2 h-11 px-4 rounded-full border dp-glass-nav transition-colors hover:border-[var(--dp-gold)]"
            >
              <Phone
                className="h-[15px] w-[15px] shrink-0"
                aria-hidden="true"
                style={{ color: isDarkHeroTop ? '#F3D799' : 'var(--event-accent-text)' }}
              />
              <span className="text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap">
                {contact.displayPhone}
              </span>
            </a>
          ) : null}
          {whatsappHref ? (
            <a
              href={whatsappHref}
              onClick={onWhatsappClick}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.header.whatsappNow}
              title={copy.header.whatsappNow}
              className="hidden lg:inline-flex items-center justify-center rounded-full bg-[#25D366] h-11 w-11 text-white shadow-[0_4px_14px_rgba(37,211,102,0.32)] transition-colors hover:bg-[#1FBE5B] active:scale-95"
            >
              <WhatsAppIcon className="h-[19px] w-[19px] shrink-0" />
            </a>
          ) : null}
          <div className="hidden sm:block">
            <LanguageSwitcher tone={isDarkHeroTop ? 'light' : 'default'} />
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? copy.header.closeMenu : copy.header.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="site-mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
            style={{
              backgroundColor: isDarkHeroTop
                ? 'rgba(26, 10, 16, 0.42)'
                : 'var(--event-header-glass)',
              borderColor: isDarkHeroTop
                ? 'rgba(232, 201, 140, 0.38)'
                : 'var(--event-header-border)',
              color: isDarkHeroTop ? '#FFFDF9' : 'var(--event-header-text)',
            }}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border dp-glass-nav cursor-pointer transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="site-mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: DP_EASE }}
            style={{
              // Opaque on purpose: this panel covers the page, so nothing may show through.
              backgroundColor: 'var(--event-canvas)',
              borderColor: 'var(--event-header-border)',
            }}
            className="lg:hidden border-t fixed inset-x-0 top-[64px] sm:top-[72px] bottom-[var(--dp-mobile-bar-h)] flex flex-col overflow-hidden shadow-[0_18px_40px_rgba(37,35,38,0.12)]"
          >
            <nav
              aria-label={copy.header.mobileNav}
              className="flex flex-col flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pt-2 pb-4"
            >
              {NAV_ITEMS.map((item) => {
                const isEventRoute =
                  item.to === '/events' &&
                  (CELEBRATION_ROUTE_PATHS.has(pathname) || pathname.startsWith('/events/'));
                const active =
                  isEventRoute ||
                  pathname === item.to ||
                  (item.to !== '/' && pathname.startsWith(item.to + '/'));
                return (
                  <AppLink
                    key={item.to}
                    to={item.to}
                    className={`flex items-center justify-between gap-3 min-h-[46px] px-4 py-3 rounded-[12px] text-[15.5px] font-medium transition-colors ${
                      active
                        ? 'bg-[var(--event-surface)]/85 text-[var(--event-accent-text)] font-semibold'
                        : 'text-[var(--event-header-text)] hover:bg-[var(--event-surface)]/45'
                    }`}
                  >
                    <span>{navLabel(item.to)}</span>
                    {active ? (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--event-accent)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </AppLink>
                );
              })}

              <div className="sm:hidden mt-4 flex items-center justify-between gap-3 px-1">
                <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--event-header-muted)]">
                  {copy.common.language}
                </span>
                <LanguageSwitcher />
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Scroll-Progress Reading Thread (hidden when navbar is transparent at top) */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[3px] bg-[var(--event-accent)] transition-opacity duration-300 ${
          isScrolled ? 'opacity-90' : 'opacity-0'
        }`}
        aria-hidden="true"
      />
    </header>

    {/*
      Floating contact dock for phones and tablets: a recognisable glyph plus two short
      words, so the action reads instantly without long labels that truncate on a 320px
      screen. It floats in thumb reach, retracts while scrolling down, and clears the
      iPhone home indicator. The number stays available via aria-label and tooltip.
    */}
    <div className="lg:hidden pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
      <div
        className="dp-contact-dock pointer-events-auto backdrop-blur-[22px] backdrop-saturate-[1.8]"
        data-retracted={dockRetracted && !mobileOpen ? 'true' : 'false'}
        style={{
          backgroundColor: 'var(--event-header-glass)',
          marginBottom: 'max(10px, env(safe-area-inset-bottom))',
        }}
      >
        {callHref ? (
          <a
            href={callHref}
            onClick={onCallClick}
            aria-label={`${copy.header.callNow} ${contact.displayPhone}`}
            title={`${copy.header.callNow}${contact.displayPhone ? ` · ${contact.displayPhone}` : ''}`}
            className="dp-dock-btn dp-dock-btn--call"
          >
            <Phone className="dp-dock-glyph" aria-hidden="true" />
            <span className="dp-dock-label">{copy.header.callShort}</span>
          </a>
        ) : null}
        {callHref && whatsappHref ? (
          <span className="dp-dock-divider" aria-hidden="true" />
        ) : null}
        {whatsappHref ? (
          <a
            href={whatsappHref}
            onClick={onWhatsappClick}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={copy.header.whatsappNow}
            title={copy.header.whatsappNow}
            className="dp-dock-btn dp-dock-btn--wa"
          >
            <span className="dp-dock-halo" aria-hidden="true" />
            <WhatsAppIcon className="dp-dock-glyph dp-dock-glyph--wa" />
            <span className="dp-dock-label">{copy.header.whatsappShort}</span>
          </a>
        ) : null}
      </div>
    </div>
    </>
  );
}
