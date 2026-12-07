'use client'

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Car,
  Check,
  ChevronDown,
  Flower2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  UserCheck,
  UtensilsCrossed,
} from 'lucide-react';
import {
  BrandImage,
  HeroSecondaryButton,
  PrimaryButton,
  SectionHeading,
  getVenueDirectionsUrl,
} from '../ui/BrandUi';
import { LightboxModal } from '../ui/LightboxModal';
import {
  CeremonyMotif,
  DP_EASE,
  EditorialParallaxFrame,
  HairlineRuleDraw,
  ScrollSectionReveal,
  ScrollTimelineTrack,
  StaggerCard,
  StaggerGrid,
  VenueMarqueeRibbon,
} from '../ui/MotionPrimitives';
import { EVENT_THEMES } from '../../../config/eventThemes';
import { AppLink } from '../../../lib/app-nav';
import { useLanguage } from '../../../lib/i18n';
import { useRouter } from '../../../lib/app-nav';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  normalizePageSlug,
  resolveWhatsAppNumber,
  trackContactCta,
} from '../../../lib/whatsapp';
import { contactCtaPageLabel } from '../../../lib/contact-analytics-copy';
import { HomePageHi } from './HomePageHi';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

const HOSTING_JOURNEY = [
  {
    step: '01',
    title: 'Enquire',
    body: 'Share your preferred celebration date, approximate guest range, and event flow online or by calling 099-368-93530.',
  },
  {
    step: '02',
    title: 'Visit & Plan',
    body: 'Tour our air-conditioned banquet hall and open-air lawn at Rampur Tiraha, Khorabar with direct management guidance.',
  },
  {
    step: '03',
    title: 'Customise',
    body: 'Finalise seating arrangements, mandap or stage placement, ceremony lighting, and catering preferences.',
  },
  {
    step: '04',
    title: 'Celebrate',
    body: 'Arrive calmly with your family while our venue team—trusted in Gorakhpur since 2005—coordinates smooth flow across every ritual.',
  },
] as const;

const HOSPITALITY_PILLARS = [
  {
    icon: Building2,
    title: 'Indoor AC Hall & Open-Air Lawn',
    body: 'Host rituals under open skies or celebrate in climate-controlled indoor comfort across adaptable seating layouts in Khorabar.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Guided Catering Coordination',
    body: 'Discuss customised vegetarian and multi-cuisine menus suited to daytime ceremonies and grand evening dining.',
  },
  {
    icon: Flower2,
    title: 'Ceremony-Specific Décor Freedom',
    body: 'Tailor each function—from marigold Haldi corners and botanical Mehndi seating to dramatic Sangeet lighting.',
  },
  {
    icon: UserCheck,
    title: 'Hosting Families Since 2005',
    body: 'Over two decades of personal owner-led walkthroughs and guidance rather than impersonal call queues.',
  },
  {
    icon: Car,
    title: 'Easy Rampur Tiraha Landmark Access',
    body: 'Recognisable arrival near Sanskriti Public School & Engineering College, Khorabar for local and outstation guests.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear, Transparent Confirmation',
    body: 'Dates, space suitability, and setup specifics are reviewed openly in person before you lock your booking.',
  },
] as const;

export function HomePage({ data }: { data: PublicSiteBootstrap }) {
  const { language } = useLanguage();
  const { business, contact, pages, spaces, events, media, facilities, faqs, testimonials } = data;
  const mediaById = new Map(media.map((m) => [m.id, m]));
  const heroMedia = mediaById.get(pages.home.heroImageId) || media[0];
  const featuredGallery = (
    media.filter((m) => m.featured).length >= 5
      ? media.filter((m) => m.featured)
      : media.filter((m) => m.published)
  ).slice(0, 5);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id ?? '');

  const activePreviewEvent =
    events.find((e) => e.id === selectedEventId) || events[0];
  const activePreviewTheme = activePreviewEvent
    ? EVENT_THEMES[activePreviewEvent.themeKey]
    : null;
  const activePreviewImg = activePreviewEvent
    ? mediaById.get(activePreviewEvent.imageId)
    : undefined;

  const { pathname } = useRouter();
  const pageSlug = normalizePageSlug(pathname);
  const whatsappHref =
    contact.showWhatsappButton && resolveWhatsAppNumber(contact)
      ? buildWhatsAppUrl(
          resolveWhatsAppNumber(contact),
          buildGeneralWhatsAppMessage(business.brandName, language, {
            pageSlug,
            pageLabel: contactCtaPageLabel(pageSlug, language),
          }),
        )
      : null;
  const callHref =
    contact.showCallButton && contact.callablePhone
      ? `tel:${contact.callablePhone}`
      : null;
  const onCallClick = () => trackContactCta('call', language, pageSlug);
  const onWhatsappClick = () => trackContactCta('whatsapp', language, pageSlug);
  const directionsUrl = getVenueDirectionsUrl(business);

  if (language === 'hi') {
    return <HomePageHi data={data} />;
  }

  return (
    <div>
      {/* 1. Centered Full-Bleed Architectural Venue Hero with Feather-Blurred Centerpiece */}
      <section className="relative isolate overflow-hidden bg-[var(--dp-espresso-deep)] text-white border-b border-[var(--dp-gold)]/25">
        {/* Full-bleed venue backdrop photograph */}
        <motion.div
          initial={{ scale: 1.04, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.85, ease: DP_EASE }}
          className="absolute inset-0 -z-20"
          aria-hidden="true"
        >
          <BrandImage
            media={heroMedia}
            fallbackLabel="Dev Palace Banquet Hall"
            priority
            className="w-full h-full object-cover scale-[1.02] brightness-[0.92]"
          />
        </motion.div>

        {/* Light photo-preserving wash */}
        <div className="absolute inset-0 -z-10 dp-hero-photo-scrim" aria-hidden="true" />

        <div className="dp-container dp-hero-bleed-home min-h-[min(88svh,50rem)] flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, ease: DP_EASE }}
            className="relative isolate px-4 py-8 sm:px-10 sm:py-10 max-w-4xl mx-auto text-center dp-hero-text-shadow"
          >
            {/* Seamless edge-free blur mist behind centered text (no box, no border) */}
            <div
              className="pointer-events-none absolute -inset-x-6 -inset-y-4 sm:-inset-x-10 sm:-inset-y-6 -z-10 dp-hero-soft-veil"
              aria-hidden="true"
            />

            {/* Khorabar, Gorakhpur & Est. 2005 SEO Eyebrow above H1 */}
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#F5DC9F] dp-hero-3d-subtitle">
              {pages.home.heroEyebrow ||
                `KHORABAR, ${business.city.toUpperCase()}’S PREMIER BANQUET HALL${
                  business.showEstablishedYear && business.establishedYear
                    ? ` · EST. ${business.establishedYear}`
                    : ''
                }`}
            </p>
            <HairlineRuleDraw className="mx-auto h-px w-20 bg-[#E8C98C]/90 my-5" delay={0.12} />

            <h1 className="font-display text-[clamp(2.1rem,5.2vw,4.55rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFFDF9] dp-hero-3d-title">
              {pages.home.heroHeadline}
            </h1>

            {/* Concise SEO Tagline directly below H1 */}
            <p className="mt-4 font-display text-[clamp(1.2rem,2.1vw,1.55rem)] font-medium leading-[1.35] text-[#F8E4B6] max-w-[48ch] mx-auto dp-hero-3d-subtitle">
              Royal Weddings, Sunlit Haldi Mornings, Botanical Mehndi &amp; Grand Sangeet Nights in Khorabar, {business.city}.
            </p>

            <p className="mt-4 text-[15px] sm:text-[17px] leading-[1.7] text-[#FFF9F4] max-w-[58ch] mx-auto dp-hero-3d-subtitle">
              {pages.home.heroSubheadline}
            </p>

            {/* Centered Pill-Rounded CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 [text-shadow:none]">
              <AppLink
                to="/book-now"
                className="group inline-flex items-center justify-center gap-2 min-h-[50px] max-w-full px-6 sm:px-8 py-3 rounded-full text-center text-[14.5px] sm:text-[15px] font-semibold bg-[#FFFDF9] text-[var(--dp-berry-deep)] border border-[#E8C98C] hover:bg-[#F7EEDC] hover:-translate-y-0.5 transition-all duration-150 shadow-[0_8px_24px_rgba(12,4,8,0.24)]"
              >
                <span>{pages.home.heroPrimaryCtaLabel || 'Send an Event Enquiry'}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </AppLink>

              <HeroSecondaryButton to="/banquet-spaces">
                {pages.home.heroSecondaryCtaLabel || 'Explore Banquet Spaces'}
              </HeroSecondaryButton>

              {callHref ? (
                <HeroSecondaryButton href={callHref} onClick={onCallClick}>
                  <Phone className="w-4 h-4 text-[#E8C98C]" aria-hidden="true" />
                  <span>Call {contact.displayPhone}</span>
                </HeroSecondaryButton>
              ) : whatsappHref ? (
                <a
                  href={whatsappHref}
                  onClick={onWhatsappClick}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] max-w-full px-6 sm:px-7 py-3 rounded-full text-center text-[14.5px] sm:text-[15px] font-semibold text-[#FFFDF9] bg-black/25 backdrop-blur-xs border border-[#E8C98C]/60 hover:bg-black/40 hover:border-[#E8C98C] hover:-translate-y-0.5 transition-all duration-150"
                >
                  <MessageCircle className="w-4 h-4 text-[#E8C98C]" aria-hidden="true" />
                  <span>WhatsApp Us</span>
                </a>
              ) : null}
            </div>

            {/* Quiet centered unboxed venue details + Khorabar directions link */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[13px] text-[#F3EAE4]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#F3D799] shrink-0" aria-hidden="true" />
                <span>
                  {business.addressVerified && business.streetAddress
                    ? `${business.streetAddress}, ${business.city}`
                    : business.landmark || `${business.city}, ${business.state}`}
                </span>
              </span>
              <span aria-hidden="true" className="text-[#E8C98C]/80">
                ·
              </span>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#F3D799] font-semibold hover:underline underline-offset-4"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Get Khorabar Directions</span>
              </a>
              {business.showEstablishedYear && business.establishedYear ? (
                <>
                  <span aria-hidden="true" className="text-[#E8C98C]/80">
                    ·
                  </span>
                  <span>Trusted Since {business.establishedYear}</span>
                </>
              ) : null}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Architectural Marquee Divider Ribbon */}
      <VenueMarqueeRibbon
        items={[
          'Serving Khorabar & Gorakhpur Since 2005',
          'Rampur Tiraha · Near Sanskriti Public School',
          'Marriage Ceremonies & Mandap',
          'Sunlit Haldi Mornings',
          'Mehndi & Sangeet Lounges',
          'Air-Conditioned Hall & Open-Air Lawn',
        ]}
      />

      {/* 2. Venue Introduction */}
      <section className="dp-section bg-[var(--dp-white)]">
        <div className="dp-container">
          <ScrollSectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow={pages.home.introEyebrow}
                title={pages.home.introHeading}
              />
              <HairlineRuleDraw className="mt-6 h-px w-16 bg-[var(--dp-gold)]" delay={0.15} />
            </div>
            <div className="lg:col-span-7 space-y-5 text-[16px] leading-[1.75] text-[var(--dp-text-secondary)]">
              <p>{pages.home.introBody}</p>
              <p className="text-[14px] text-[var(--dp-text-muted)]">
                Online enquiries initiate a direct conversation with our management team. Date
                availability, venue suitability, and booking confirmation are finalized personally
                after reviewing your requirements.
              </p>
              <div>
                <AppLink
                  to="/about"
                  className="group inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--dp-berry-dark)] hover:underline underline-offset-4"
                >
                  <span>Read about Dev Palace</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </AppLink>
              </div>
            </div>
          </ScrollSectionReveal>
        </div>
      </section>

      {/* 3. Magazine Corner-Notch Banquet Spaces */}
      {spaces.length > 0 ? (
        <section
          className="dp-section border-y border-[var(--dp-border)]"
          style={{
            backgroundImage: 'linear-gradient(170deg, #FAF8F5 0%, #F5EEE7 100%)',
          }}
        >
          <div className="dp-container">
            <ScrollSectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <SectionHeading
                eyebrow="OUR VENUES"
                title="Find the right space for your celebration."
                description="Explore our indoor air-conditioned hall and open-air grounds in Gorakhpur. Exact seating and floor layouts are shared during your enquiry or walkthrough."
              />
              <AppLink
                to="/banquet-spaces"
                className="group inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Compare all spaces</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </AppLink>
            </ScrollSectionReveal>

            <StaggerGrid staggerDelay={0.1} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {spaces.map((space) => {
                const img = mediaById.get(space.imageId);
                return (
                  <StaggerCard key={space.id}>
                    <article className="group bg-[var(--dp-white)] rounded-[18px] border border-[var(--dp-border)] overflow-hidden shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] transition-all duration-200 hover:-translate-y-0.5 flex flex-col h-full">
                      <div className="relative aspect-[4/3] w-full overflow-hidden">
                        <EditorialParallaxFrame offset={12} className="w-full h-full">
                          <BrandImage
                            media={img}
                            fallbackLabel={space.name}
                            showSampleTag
                            className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        </EditorialParallaxFrame>

                        {/* Magazine Corner-Notch Space Title */}
                        <div className="absolute bottom-0 left-0 z-10 rounded-tr-[20px] bg-[var(--dp-white)] px-6 pt-3.5 pb-1.5 max-w-[88%]">
                          <h3 className="font-display text-[26px] sm:text-[28px] font-semibold leading-[1.12] text-[var(--dp-berry-dark)]">
                            {space.name}
                          </h3>
                        </div>
                      </div>

                      <div className="px-6 pb-6 pt-3 sm:px-8 sm:pb-8 flex-1 flex flex-col">
                        <div className="text-[12px] font-medium text-[var(--dp-text-muted)] flex flex-wrap items-center gap-2 mb-3">
                          <span>
                            {space.category === 'ac-hall' ? 'Air-Conditioned Hall' : 'Open-Air Venue'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {space.verificationStatus === 'confirmed'
                              ? 'Owner Verified'
                              : 'Capacity Shared on Enquiry'}
                          </span>
                        </div>
                        <p className="text-[15px] leading-[1.7] text-[var(--dp-text-secondary)]">
                          {space.shortDescription}
                        </p>
                        <ul className="mt-5 space-y-2 text-[14px] text-[var(--dp-text-secondary)]">
                          {space.features.slice(0, 3).map((feat) => (
                            <li key={feat} className="flex items-start gap-2.5">
                              <Check
                                className="w-4 h-4 text-[var(--dp-berry)] shrink-0 mt-1"
                                aria-hidden="true"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-7 pt-5 border-t border-[var(--dp-border)] flex flex-wrap items-center justify-between gap-4">
                          <AppLink
                            to={`/banquet-spaces/${space.slug}`}
                            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline"
                          >
                            <span>View space details</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </AppLink>
                          <AppLink
                            to={`/book-now?space=${encodeURIComponent(space.name)}`}
                            className="text-[14px] font-medium text-[var(--dp-text-secondary)] hover:text-[var(--dp-text)]"
                          >
                            Ask about dates
                          </AppLink>
                        </div>
                      </div>
                    </article>
                  </StaggerCard>
                );
              })}
            </StaggerGrid>
          </div>
        </section>
      ) : null}

      {/* 4. 4-Step Hosting Journey: From First Call to Final Farewell */}
      <section className="dp-section bg-[var(--dp-white)] border-b border-[var(--dp-border)]">
        <div className="dp-container">
          <ScrollSectionReveal className="mb-14">
            <SectionHeading
              eyebrow="HOW BOOKING WORKS"
              title="From first call to final farewell."
              description="A simple, personal process designed so families know what to expect at every stage."
              align="center"
            />
          </ScrollSectionReveal>

          <div className="relative">
            <ScrollTimelineTrack
              className="hidden lg:block absolute top-7 left-[10%] right-[10%] h-px bg-[var(--dp-gold)]/55"
              delay={0.1}
            />
            <StaggerGrid staggerDelay={0.09} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {HOSTING_JOURNEY.map((item) => (
                <StaggerCard key={item.step}>
                  <div className="relative text-center flex flex-col items-center">
                    <span className="relative z-10 w-14 h-14 rounded-full border-2 border-[var(--dp-gold)] bg-[var(--dp-cream)] flex items-center justify-center font-display text-[22px] font-semibold tabular-nums text-[var(--dp-berry-dark)] shadow-[var(--dp-shadow-xs)]">
                      {item.step}
                    </span>
                    <h3 className="mt-5 font-display text-[24px] font-semibold text-[var(--dp-text)]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.7] text-[var(--dp-text-secondary)] max-w-[30ch]">
                      {item.body}
                    </p>
                  </div>
                </StaggerCard>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 5. Celebrations & Interactive Atmosphere Switcher */}
      {events.length > 0 ? (
        <section className="dp-section bg-[var(--dp-ivory)]">
          <div className="dp-container">
            <ScrollSectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <SectionHeading
                eyebrow="CELEBRATIONS WE HOST"
                title="Tailored atmosphere for every family occasion."
                description="Switch between wedding functions to preview each ceremony’s layered palette, lighting mood, and venue flow—or open a dedicated celebration page."
              />
              <AppLink
                to="/events"
                className="group inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline whitespace-nowrap shrink-0"
              >
                <span>All celebrations</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </AppLink>
            </ScrollSectionReveal>

            {/* Interactive Celebration Mood Previewer */}
            {activePreviewEvent && activePreviewTheme ? (
              <ScrollSectionReveal>
                <div
                  data-event-theme={activePreviewEvent.themeKey}
                  className="mb-10 rounded-[20px] border overflow-hidden transition-all duration-300 shadow-[var(--dp-shadow-sm)]"
                  style={{
                    borderColor: activePreviewTheme.borderHex,
                    backgroundImage: `radial-gradient(600px circle at 85% 20%, ${activePreviewTheme.ambientGlowHex}, transparent 70%), ${activePreviewTheme.heroGradient}`,
                  }}
                >
                  {/* Segmented Interactive Tab Bar */}
                  <div
                    role="tablist"
                    aria-label="Preview ceremony atmosphere"
                    className="flex flex-wrap items-center gap-2 p-3 sm:px-6 border-b bg-[var(--dp-white)]/92 backdrop-blur-sm"
                    style={{ borderColor: activePreviewTheme.borderHex }}
                  >
                    {events.map((ev) => {
                      const t = EVENT_THEMES[ev.themeKey];
                      const isSelected = ev.id === activePreviewEvent.id;
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setSelectedEventId(ev.id)}
                          className={`relative px-5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            isSelected
                              ? ''
                              : 'text-[var(--dp-text-secondary)] hover:text-[var(--dp-text)]'
                          }`}
                          style={isSelected ? { color: t.buttonTextHex } : undefined}
                        >
                          {isSelected ? (
                            <motion.span
                              layoutId="home-ceremony-tab-bg"
                              transition={{ duration: 0.24, ease: DP_EASE }}
                              className="absolute inset-0 rounded-full border"
                              style={{
                                backgroundImage: t.buttonGradient,
                                borderColor: t.buttonBorderHex,
                              }}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="relative z-10 flex items-center gap-2">
                            <span
                              className="w-2 h-2 rounded-full border border-white/40"
                              style={{
                                backgroundColor: isSelected ? t.surfaceHex : t.accentHex,
                              }}
                              aria-hidden="true"
                            />
                            <span>{t.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Animated Ceremony Stage */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePreviewEvent.id}
                      initial={{ opacity: 0.2, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0.15, y: -6 }}
                      transition={{ duration: 0.26, ease: DP_EASE }}
                      className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 lg:p-10 items-center"
                    >
                      <div className="lg:col-span-6 space-y-4">
                        <div className="flex items-center gap-3">
                          <div style={{ color: activePreviewTheme.readableTextHex }}>
                            <CeremonyMotif
                              themeKey={activePreviewEvent.themeKey}
                              className="w-12 h-12"
                            />
                          </div>
                          <div>
                            <p
                              className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                              style={{ color: activePreviewTheme.readableTextHex }}
                            >
                              {activePreviewTheme.label} · {activePreviewTheme.mood}
                            </p>
                            <p
                              className="text-[13px]"
                              style={{ color: activePreviewTheme.textMutedHex }}
                            >
                              {activePreviewTheme.defaultTimeWindow}
                            </p>
                          </div>
                        </div>

                        <h3
                          className="font-display text-[clamp(1.8rem,2.8vw,2.6rem)] font-semibold leading-[1.1]"
                          style={{ color: activePreviewTheme.textHex }}
                        >
                          {activePreviewEvent.title}
                        </h3>
                        <p
                          className="text-[15px] leading-[1.7]"
                          style={{ color: activePreviewTheme.textSecondaryHex }}
                        >
                          {activePreviewEvent.description}
                        </p>

                        {activePreviewEvent.ceremonyFlow && activePreviewEvent.ceremonyFlow.length > 0 ? (
                          <div
                            className="pt-3 border-t grid grid-cols-1 sm:grid-cols-2 gap-4"
                            style={{ borderColor: activePreviewTheme.borderHex }}
                          >
                            {activePreviewEvent.ceremonyFlow.slice(0, 2).map((step) => (
                              <div key={step.phase}>
                                <p
                                  className="text-[11px] font-semibold uppercase tracking-[0.1em]"
                                  style={{ color: activePreviewTheme.readableTextHex }}
                                >
                                  {step.phase}
                                </p>
                                <p
                                  className="text-[14px] font-semibold mt-0.5"
                                  style={{ color: activePreviewTheme.textHex }}
                                >
                                  {step.title}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : null}

                        <div className="pt-2 flex flex-wrap items-center gap-4">
                          <PrimaryButton
                            to={activePreviewEvent.dedicatedPath || `/events/${activePreviewEvent.slug}`}
                          >
                            <span>Explore {activePreviewTheme.label}</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </PrimaryButton>
                          <span
                            className="text-[13px]"
                            style={{ color: activePreviewTheme.textMutedHex }}
                          >
                            Palette: {activePreviewTheme.paletteDescriptors.join(' · ')}
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-6">
                        <div
                          className="aspect-[16/10] rounded-[16px] overflow-hidden border shadow-[var(--dp-shadow-md)]"
                          style={{ borderColor: activePreviewTheme.borderHex }}
                        >
                          <BrandImage
                            media={activePreviewImg}
                            fallbackLabel={activePreviewEvent.title}
                            showSampleTag
                          />
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </ScrollSectionReveal>
            ) : null}

            {/* All Celebration Cards Editorial Bento Grid */}
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6">
              {events.map((ev, index) => {
                const theme = EVENT_THEMES[ev.themeKey];
                const img = mediaById.get(ev.imageId);
                const targetPath = ev.dedicatedPath || `/events/${ev.slug}`;
                const colSpanClass =
                  events.length === 5
                    ? index < 2
                      ? 'lg:col-span-3'
                      : 'lg:col-span-2'
                    : events.length === 4
                    ? 'lg:col-span-3'
                    : 'lg:col-span-2';
                const aspectClass =
                  events.length === 5 && index < 2 ? 'aspect-[16/10]' : 'aspect-[4/3]';
                return (
                  <StaggerCard key={ev.id} className={colSpanClass}>
                    <article
                      data-event-theme={ev.themeKey}
                      className="group h-full rounded-[16px] border overflow-hidden flex flex-col shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] transition-all duration-200 hover:-translate-y-1"
                      style={{
                        backgroundImage: theme.canvasGradient,
                        borderColor: theme.borderHex,
                      }}
                    >
                      <div className={`${aspectClass} w-full overflow-hidden`}>
                        <BrandImage
                          media={img}
                          fallbackLabel={ev.title}
                          className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <div
                        className="p-5 flex-1 flex flex-col justify-between"
                        style={{
                          backgroundImage: theme.heroGradient,
                        }}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
                                {[theme.accentHex, theme.surfaceHex, theme.detailHex].map((hex, i) => (
                                  <span
                                    key={`${hex}-${i}`}
                                    className="w-2 h-2 rounded-full border"
                                    style={{ backgroundColor: hex, borderColor: theme.borderHex }}
                                  />
                                ))}
                              </span>
                              <p
                                className="text-[11px] font-semibold uppercase tracking-[0.12em]"
                                style={{ color: theme.readableTextHex }}
                              >
                                {theme.label}
                              </p>
                            </div>
                            <div style={{ color: theme.readableTextHex }} className="shrink-0">
                              <CeremonyMotif themeKey={ev.themeKey} className="w-7 h-7" />
                            </div>
                          </div>
                          <h3
                            className="font-display text-[24px] font-semibold leading-[1.16]"
                            style={{ color: theme.textHex }}
                          >
                            {ev.title}
                          </h3>
                          <p
                            className="mt-2.5 text-[14px] leading-[1.65]"
                            style={{ color: theme.textSecondaryHex }}
                          >
                            {ev.summary}
                          </p>
                        </div>
                        <div
                          className="mt-5 pt-3.5 border-t flex items-center justify-between gap-2"
                          style={{ borderColor: theme.borderHex }}
                        >
                          <AppLink
                            to={targetPath}
                            className="inline-flex items-center gap-1.5 text-[13px] font-semibold hover:underline underline-offset-4"
                            style={{ color: theme.readableTextHex }}
                          >
                            <span>Explore {theme.label}</span>
                            <ArrowRight
                              className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </AppLink>
                        </div>
                      </div>
                    </article>
                  </StaggerCard>
                );
              })}
            </StaggerGrid>
          </div>
        </section>
      ) : null}

      {/* 6. Why Families Choose Us: 6 Hospitality Pillars */}
      <section
        className="dp-section border-y border-[var(--dp-border)]"
        style={{
          backgroundImage: 'linear-gradient(170deg, #F8F3ED 0%, #F2E8DE 100%)',
        }}
      >
        <div className="dp-container">
          <ScrollSectionReveal className="mb-12">
            <SectionHeading
              eyebrow="WHY FAMILIES CHOOSE DEV PALACE"
              title="Thoughtful hosting for every generation."
              description="Warm personal guidance, flexible spaces, and unhurried planning tailored around Indian family celebrations."
              align="center"
            />
          </ScrollSectionReveal>

          <StaggerGrid staggerDelay={0.07} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {HOSPITALITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <StaggerCard key={pillar.title}>
                  <article className="h-full rounded-[16px] border border-[var(--dp-border)] bg-[var(--dp-white)] p-6 sm:p-7 shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-sm)] transition-all duration-200 hover:-translate-y-0.5">
                    <span className="inline-flex w-11 h-11 rounded-[10px] bg-[var(--dp-champagne-soft)] border border-[var(--dp-gold)]/40 items-center justify-center text-[var(--dp-berry-dark)]">
                      <Icon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-[23px] font-semibold leading-[1.2] text-[var(--dp-text)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.7] text-[var(--dp-text-secondary)]">
                      {pillar.body}
                    </p>
                  </article>
                </StaggerCard>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 7. Tight Bento Gallery Photo Story */}
      {featuredGallery.length > 0 ? (
        <section className="dp-section bg-[var(--dp-white)] border-b border-[var(--dp-border)]">
          <div className="dp-container">
            <ScrollSectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <SectionHeading
                eyebrow="PHOTO STORY"
                title="Inside the celebration spaces."
                description="Select any frame to inspect lighting, seating arrangements, and ceremony setups."
              />
              <AppLink
                to="/gallery"
                className="group inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Open full gallery</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </AppLink>
            </ScrollSectionReveal>

            <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {featuredGallery.map((item, idx) => {
                const isLead = featuredGallery.length >= 5 && idx === 0;
                return (
                  <StaggerCard
                    key={item.id}
                    className={isLead ? 'col-span-2 row-span-2' : ''}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      aria-label={`Open photograph: ${item.altText}`}
                      className="w-full h-full aspect-square group relative rounded-[14px] overflow-hidden border border-[var(--dp-border)] bg-[var(--dp-cream)] text-left cursor-pointer shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] transition-shadow duration-200"
                    >
                      <BrandImage
                        media={item}
                        className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        showSampleTag
                      />
                    </button>
                  </StaggerCard>
                );
              })}
            </StaggerGrid>
          </div>
        </section>
      ) : null}

      {/* 8. Verified Facilities & Helpful FAQs */}
      <section className="dp-section bg-[var(--dp-ivory)]">
        <div className="dp-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <ScrollSectionReveal className="lg:col-span-5 space-y-6">
              <SectionHeading
                eyebrow="VENUE ESSENTIALS"
                title="Verified hospitality details."
                description="Every facility note below reflects information currently confirmed for visitor guidance."
              />
              <ul className="divide-y divide-[var(--dp-border)] border-t border-[var(--dp-border)]">
                {facilities.map((fac) => (
                  <li key={fac.id} className="py-4">
                    <h3 className="text-[15px] font-semibold text-[var(--dp-text)]">{fac.title}</h3>
                    <p className="mt-1 text-[14px] leading-[1.6] text-[var(--dp-text-secondary)]">
                      {fac.description}
                    </p>
                  </li>
                ))}
              </ul>
              {/* Local Khorabar Directions & Callout */}
              <div className="rounded-[14px] border border-[var(--dp-border)] bg-[var(--dp-white)] p-5 space-y-3 shadow-[var(--dp-shadow-xs)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dp-gold-text)]">
                  VENUE LOCATION &amp; DIRECTIONS
                </p>
                <p className="text-[14px] leading-[1.65] text-[var(--dp-text-secondary)]">
                  {business.landmark ||
                    'Near Sanskriti Public School & Engineering College, Rampur Tiraha, Khorabar, Gorakhpur, Uttar Pradesh'}
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold border border-[var(--dp-border)] bg-[var(--dp-ivory)] text-[var(--dp-berry-dark)] hover:border-[var(--dp-gold)] transition-colors whitespace-nowrap"
                  >
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Khorabar Directions</span>
                  </a>
                  {callHref ? (
                    <a
                      href={callHref}
                      onClick={onCallClick}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold border border-[var(--dp-gold)]/55 bg-[var(--dp-champagne-soft)] text-[var(--dp-berry-dark)] hover:bg-[var(--dp-cream)] transition-colors whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Call {contact.displayPhone}</span>
                    </a>
                  ) : null}
                </div>
              </div>

              <div>
                <AppLink
                  to="/facilities"
                  className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline"
                >
                  <span>View full facilities guide</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </AppLink>
              </div>
            </ScrollSectionReveal>

            <ScrollSectionReveal delay={0.08} className="lg:col-span-7">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--dp-gold-text)] mb-3">
                COMMON QUESTIONS
              </p>
              <h2 className="font-display text-[clamp(1.85rem,2.8vw,2.5rem)] font-semibold text-[var(--dp-text)] mb-6">
                Enquiries &amp; Venue Walkthroughs
              </h2>
              <div className="divide-y divide-[var(--dp-border)] border border-[var(--dp-border)] bg-[var(--dp-white)]/85 rounded-[14px] px-5 sm:px-6">
                {faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="text-[16px] font-semibold text-[var(--dp-text)]">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-[var(--dp-text-muted)] shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.18, ease: DP_EASE }}
                            className="pb-5 pr-8 text-[15px] leading-[1.7] text-[var(--dp-text-secondary)]"
                          >
                            {faq.answer}
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </ScrollSectionReveal>
          </div>
        </div>
      </section>

      {/* Optional Testimonials — only shown if owner added verified, permissioned quotes */}
      {pages.home.showTestimonialsSection && testimonials.length > 0 ? (
        <section className="dp-section-compact bg-[var(--dp-white)] border-t border-[var(--dp-border)]">
          <div className="dp-container">
            <SectionHeading
              eyebrow="FAMILY NOTES"
              title="Words from families who celebrated here."
            />
            <StaggerGrid className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((t) => (
                <StaggerCard key={t.id}>
                  <blockquote className="bg-[var(--dp-ivory)] rounded-[14px] border border-[var(--dp-border)] p-6 sm:p-8 h-full">
                    <p className="font-display text-[22px] leading-[1.45] text-[var(--dp-text)]">
                      “{t.quote}”
                    </p>
                    <footer className="mt-4 text-[13px] text-[var(--dp-text-muted)] flex items-center gap-2">
                      <span className="font-semibold text-[var(--dp-text)]">{t.guestName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.eventLabel}</span>
                    </footer>
                  </blockquote>
                </StaggerCard>
              ))}
            </StaggerGrid>
          </div>
        </section>
      ) : null}

      {/* 9. Deep Espresso & Royal Berry Closing CTA Band */}
      <section
        className="dp-section-compact text-white border-t border-[var(--dp-gold)]/45"
        style={{ background: 'var(--dp-gradient-cta)' }}
      >
        <div className="dp-container">
          <ScrollSectionReveal className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#E8C98C] mb-3">
                DATE AVAILABILITY ENQUIRY
              </p>
              <h2 className="font-display text-[clamp(1.75rem,3.4vw,3.1rem)] font-semibold leading-[1.12] text-[#FFFDF9]">
                {pages.home.ctaBannerHeading}
              </h2>
              <p className="mt-3 text-[16px] leading-[1.7] text-[#F1E6E0]">
                {pages.home.ctaBannerBody}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <AppLink
                to="/book-now"
                className="group inline-flex items-center justify-center gap-2 min-h-[52px] max-w-full px-6 sm:px-8 py-3.5 rounded-full text-center text-[14.5px] sm:text-[15px] font-semibold bg-[#FFFDF9] text-[var(--dp-berry-deep)] border border-[#E8C98C] hover:bg-[#F7EEDC] hover:-translate-y-0.5 transition-all duration-150 shadow-[var(--dp-shadow-sm)]"
              >
                <span>Send an Enquiry</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </AppLink>
              {callHref ? (
                <a
                  href={callHref}
                  onClick={onCallClick}
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] max-w-full px-6 sm:px-7 py-3.5 rounded-full text-center text-[14.5px] sm:text-[15px] font-semibold text-[#FFFDF9] border border-[#E8C98C]/60 bg-white/10 hover:bg-white/18 hover:-translate-y-0.5 transition-all duration-150"
                >
                  <Phone className="w-4 h-4 text-[#E8C98C]" aria-hidden="true" />
                  <span>Call {contact.displayPhone}</span>
                </a>
              ) : null}
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[52px] max-w-full px-6 sm:px-7 py-3.5 rounded-full text-center text-[14.5px] sm:text-[15px] font-semibold text-[#F6DFAC] border border-[#E8C98C]/45 bg-black/20 hover:bg-black/35 hover:-translate-y-0.5 transition-all duration-150"
              >
                <Navigation className="w-4 h-4 text-[#E8C98C]" aria-hidden="true" />
                <span>Khorabar Directions</span>
              </a>
            </div>
          </ScrollSectionReveal>
        </div>
      </section>

      <LightboxModal
        items={featuredGallery}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
