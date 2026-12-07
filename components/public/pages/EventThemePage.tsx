'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, ChevronDown, Clock3, MapPin, Users } from 'lucide-react';
import { BrandImage, HeroSecondaryButton, PhotoHero, PrimaryButton, SectionHeading } from '../ui/BrandUi';
import { EnquiryForm } from '../forms/EnquiryForm';
import { LightboxModal } from '../ui/LightboxModal';
import {
  CeremonyMotif,
  DP_EASE,
  ScrollSectionReveal,
  StaggerCard,
  StaggerGrid,
} from '../ui/MotionPrimitives';
import { AppLink } from '../../../lib/app-nav';
import { EVENT_THEMES } from '../../../config/eventThemes';
import { findEventBySlug, getEventPath } from '../../../lib/events';
import { resolveEventFaqs } from '../../../lib/event-faqs';
import { resolveEventSectionCopy } from '../../../lib/event-section-copy';
import { resolveEventStory } from '../../../lib/event-page-content';
import { useLanguage } from '../../../lib/i18n';
import { resolveMediaAlt } from '../../../lib/media-hi';
import { getSiteCopy } from '../../../lib/site-copy';
import { resolveWhatsAppNumber } from '../../../lib/whatsapp';
import { PaletteSwatches } from '../events/PaletteSwatches';
import type {
  EventOffering,
  EventThemeKey,
  MediaItem,
  PublicSiteBootstrap,
} from '../../../lib/shared/schemas';

const EVENT_LABELS_HI: Record<EventThemeKey, string> = {
  wedding: 'विवाह',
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

const TIME_WINDOW_HI: Record<EventThemeKey, string> = {
  wedding: 'शाम की बारात, जयमाला और देर रात के फेरे',
  engagement: 'दोपहर या शाम का पारिवारिक मिलन',
  haldi: 'दिन की धूप में गेंदा और हल्दी की रस्म',
  mehndi: 'दोपहर की बगीचे वाली मेहंदी महफ़िल',
  sangeet: 'शाम की स्टेज प्रस्तुतियाँ और रात्रिभोज',
  birthday: 'दिन का भोज या शाम का जन्मदिन समारोह',
  anniversary: 'पारिवारिक वर्षगाँठ भोज',
  reception: 'शाम का स्वागत और रात्रिभोज',
  'baby-shower': 'दिन का पारिवारिक आशीर्वाद समारोह',
  corporate: 'दिन या शाम का कॉर्पोरेट कार्यक्रम',
  party: 'शाम का डिनर, किटी पार्टी या मिलन',
};

const PALETTE_HI: Record<EventThemeKey, string> = {
  wedding: 'मखमली बरगंडी, गहरा हरा और सुनहरी रोशनी',
  engagement: 'रोज़ गोल्ड, आइवरी और कोमल गुलाबी',
  haldi: 'गेंदा पीला, मिट्टी और धूप',
  mehndi: 'हरा, हल्दी और मिट्टी की गर्माहट',
  sangeet: 'ट्वाइलाइट बैंगनी, सोना और झूमर की चमक',
  birthday: 'हल्का आसमानी, क्रीम और रंगीन गुब्बारे',
  anniversary: 'गहरा गुलाबी, सोना और मोमबत्ती की रोशनी',
  reception: 'शैम्पेन, आइवरी और मोती की चमक',
  'baby-shower': 'पेस्टल गुलाबी, क्रीम और नरम धूप',
  corporate: 'नेवी, ग्रे और साफ़ सुनहरी लाइनें',
  party: 'शाम की अंबर, गहरा बैंगनी और स्पॉटलाइट क्रीम',
};

function labelFor(themeKey: EventThemeKey, language: 'en' | 'hi'): string {
  return language === 'hi' ? EVENT_LABELS_HI[themeKey] : EVENT_THEMES[themeKey].label;
}

export function EventThemePage({
  data,
  slug,
}: {
  data: PublicSiteBootstrap;
  slug: string;
}) {
  const event = findEventBySlug(data.events, slug);
  const { language } = useLanguage();
  const copy = getSiteCopy(language);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeFlowIdx, setActiveFlowIdx] = useState<number>(0);

  useEffect(() => {
    setActiveFlowIdx(0);
    setLightboxIdx(null);
  }, [slug, event?.id, language]);

  const relatedGallery = useMemo<MediaItem[]>(() => {
    if (!event) return [];
    const matched = data.media.filter(
      (m) =>
        m.id === event.imageId ||
        m.category === event.themeKey ||
        (event.themeKey === 'wedding' &&
          (m.category === 'banquet-hall' || m.category === 'open-air')),
    );
    const seen = new Set(matched.map((m) => m.id));
    const extras = data.media.filter((m) => !seen.has(m.id));
    return [...matched, ...extras].slice(0, 3);
  }, [data.media, event]);

  const companionEvents = useMemo(() => {
    if (!event) return [];
    const companionByTheme: Partial<Record<EventThemeKey, EventThemeKey[]>> = {
      wedding: ['engagement', 'haldi', 'sangeet'],
      engagement: ['wedding', 'mehndi', 'sangeet'],
      haldi: ['wedding', 'mehndi', 'sangeet'],
      mehndi: ['engagement', 'haldi', 'sangeet'],
      sangeet: ['wedding', 'mehndi', 'haldi'],
      birthday: ['party', 'anniversary', 'wedding'],
      anniversary: ['birthday', 'party', 'engagement'],
      party: ['birthday', 'anniversary', 'sangeet'],
      reception: ['wedding', 'sangeet', 'anniversary'],
    };
    const preferred = companionByTheme[event.themeKey] ?? ['wedding', 'birthday', 'party'];
    const companionOrder: EventThemeKey[] = [
      ...preferred.filter((key) => key !== event.themeKey),
      ...(['wedding', 'haldi', 'mehndi', 'sangeet', 'birthday', 'anniversary', 'engagement', 'party'] as EventThemeKey[]).filter(
        (key) => key !== event.themeKey && !preferred.includes(key),
      ),
    ];
    return companionOrder
      .map((key) => data.events.find((e) => e.themeKey === key))
      .filter((e): e is EventOffering => Boolean(e));
  }, [data.events, event]);

  if (!event) {
    return (
      <PhotoHero
        media={data.media[0]}
        fallbackLabel="Dev Palace Celebrations"
        breadcrumbs={[
          { label: copy.common.home, to: '/' },
          { label: copy.common.events, to: '/events' },
          { label: copy.eventPage.notFoundTitle },
        ]}
        eyebrow={copy.eventsIndex.eyebrow}
        title={copy.eventPage.notFoundTitle}
        description={copy.eventPage.notFoundDescription}
        maxWidthClass="max-w-2xl"
      >
        <PrimaryButton to="/events">{copy.eventPage.notFoundCta}</PrimaryButton>
      </PhotoHero>
    );
  }

  const theme = EVENT_THEMES[event.themeKey];
  const story = resolveEventStory(event.themeKey, language);
  const eventFaqs = resolveEventFaqs(event.themeKey, language);
  const sectionCopy = resolveEventSectionCopy(event.themeKey, language);
  const mediaById = new Map(data.media.map((m) => [m.id, m]));
  const storyGallery = (story?.gallery ?? [])
    .map((item) => {
      const media = mediaById.get(item.mediaId);
      return media ? { media, caption: item.caption, note: item.note } : null;
    })
    .filter((item): item is { media: MediaItem; caption: string; note: string } => Boolean(item));
  const galleryItems = storyGallery.length > 0
    ? storyGallery.map((item) => item.media)
    : relatedGallery;
  const heroImage = mediaById.get(event.heroImageId || event.imageId) || galleryItems[0] || data.media[0];
  const flowSteps = story?.timeline?.length ? story.timeline : event.ceremonyFlow || [];
  const safeFlowIdx = Math.min(activeFlowIdx, Math.max(flowSteps.length - 1, 0));
  const selectedStep = flowSteps[safeFlowIdx] || flowSteps[0];
  const timeWindow = language === 'hi' ? TIME_WINDOW_HI[event.themeKey] : theme.defaultTimeWindow;
  const label = labelFor(event.themeKey, language);

  const heroCopy =
    language === 'hi'
      ? {
          primary: `${label} के लिए तारीख पूछें`,
          secondary: 'वेन्यू की तस्वीरें देखें',
          venue: 'इनडोर AC हॉल और खुला लॉन',
          location: 'रामपुर तिराहा, खोराबर',
        }
      : {
          primary: `Check ${label} Availability`,
          secondary: 'View Venue Photos',
          venue: 'Indoor AC hall & open lawn',
          location: 'Rampur Tiraha, Khorabar',
        };

  const flowCopy =
    language === 'hi'
      ? {
          eyebrow: sectionCopy.timelineEyebrow,
          title: sectionCopy.timelineTitle,
          description: sectionCopy.timelineDescription,
          panelEyebrow: 'इस चरण पर',
          recommended: 'सुझाया गया स्पेस',
          enquire: 'इस चरण के लिए पूछताछ',
        }
      : {
          eyebrow: sectionCopy.timelineEyebrow,
          title: sectionCopy.timelineTitle,
          description: sectionCopy.timelineDescription,
          panelEyebrow: 'Stage focus',
          recommended: 'Recommended setting',
          enquire: 'Enquire about this stage',
        };

  const notesCopy =
    language === 'hi'
      ? {
          eyebrow: 'व्यावहारिक योजना',
          title: sectionCopy.notesTitle,
        }
      : {
          eyebrow: 'PRACTICAL PLANNING NOTES',
          title: sectionCopy.notesTitle,
        };

  const companionCopy =
    language === 'hi'
      ? {
          eyebrow: 'उत्सव पूरा करें',
          title: sectionCopy.companionTitle,
          cta: 'समारोह देखें',
          all: 'सभी उत्सव देखें',
        }
      : {
          eyebrow: 'COMPLETE THE CELEBRATION',
          title: sectionCopy.companionTitle,
          cta: 'Explore the occasion',
          all: 'View all celebrations',
        };

  const galleryCopy =
    language === 'hi'
      ? {
          eyebrow: 'उत्सव की झलक',
          title: 'वेन्यू को नज़दीक से देखिए।',
          description:
            'वेन्यू की तस्वीरें। आपकी तारीख के अनुसार सजावट, रोशनी और बैठक की अंतिम जानकारी टीम सीधे साझा करती है।',
          open: 'पूरी गैलरी देखें',
        }
      : {
          eyebrow: 'INSIDE THE CELEBRATION',
          title: 'A closer look at the setting.',
          description:
            'Photographs of the venue settings. Final décor, lighting, and seating are confirmed directly with the team for your date.',
          open: 'Open full gallery',
        };

  const faqCopy =
    language === 'hi'
      ? {
          eyebrow: 'परिवार के सवाल',
          title: sectionCopy.faqTitle,
          description: sectionCopy.faqDescription,
        }
      : {
          eyebrow: 'FAMILY QUESTIONS',
          title: sectionCopy.faqTitle,
          description: sectionCopy.faqDescription,
        };

  return (
    <div
      data-event-theme={event.themeKey}
      style={{ backgroundImage: 'var(--event-canvas-grad)' }}
      className="bg-[var(--event-canvas)] text-[var(--event-text)] transition-colors duration-300"
    >
      <PhotoHero
        media={heroImage}
        fallbackLabel={event.title}
        breadcrumbs={[
          { label: copy.common.home, to: '/' },
          { label: copy.common.events, to: '/events' },
          { label: labelFor(event.themeKey, language) },
        ]}
        maxWidthClass="max-w-5xl"
        topSlot={
          <div className="flex flex-col items-center gap-4">
            {data.events.length > 1 ? (
              <nav
                aria-label={copy.header.switchCelebration}
                className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px]"
              >
                {data.events.map((ev) => {
                  const target = getEventPath(ev);
                  const isCurrent = ev.id === event.id;
                  return (
                    <AppLink
                      key={ev.id}
                      to={target}
                      className={`relative pb-1 transition-colors whitespace-nowrap ${
                        isCurrent
                          ? 'text-[#F3D799] font-semibold'
                          : 'text-[#E3D3C9] hover:text-white'
                      }`}
                    >
                      <span>{labelFor(ev.themeKey, language)}</span>
                      {isCurrent ? (
                        <motion.span
                          layoutId="ceremony-switcher-underline"
                          transition={{ duration: 0.24, ease: DP_EASE }}
                          className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#E8C98C] rounded-full"
                          aria-hidden="true"
                        />
                      ) : null}
                    </AppLink>
                  );
                })}
              </nav>
            ) : null}
            <div className="inline-flex items-center gap-3 text-[#E8C98C]">
              <CeremonyMotif themeKey={event.themeKey} className="w-11 h-11" />
              <PaletteSwatches
                accentHex={theme.accentHex}
                surfaceHex={theme.surfaceHex}
                detailHex={theme.detailHex}
                borderHex="rgba(232, 201, 140, 0.45)"
              />
            </div>
          </div>
        }
        eyebrow={story?.heroEyebrow || `${theme.label} · DEV PALACE ${data.business.city.toUpperCase()}`}
        title={story?.heroTitle || event.title}
        description={story?.heroDescription || event.summary}
      >
        <div className="flex flex-wrap items-center justify-center gap-4">
          <PrimaryButton to={`/book-now?event=${encodeURIComponent(event.title)}`}>
            <span>{heroCopy.primary}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </PrimaryButton>
          <HeroSecondaryButton to="/gallery">{heroCopy.secondary}</HeroSecondaryButton>
        </div>
      </PhotoHero>

      {/* Compact practical ledger directly under the photograph */}
      <section
        className="border-b border-[var(--event-border)]"
        style={{ backgroundColor: 'var(--event-panel-bg)' }}
      >
        <div className="dp-container grid grid-cols-1 sm:grid-cols-3 gap-0">
          {[
            { icon: Clock3, label: language === 'hi' ? 'उपयुक्त समय' : 'Best suited to', value: timeWindow },
            { icon: Users, label: language === 'hi' ? 'वेन्यू सेटिंग' : 'Venue setting', value: heroCopy.venue },
            { icon: MapPin, label: language === 'hi' ? 'पता' : 'Location', value: heroCopy.location },
          ].map((fact, idx) => (
            <div
              key={fact.label}
              className={`flex items-start gap-3 py-5 sm:px-6 ${
                idx > 0 ? 'border-t sm:border-t-0 sm:border-l border-[var(--event-border)]' : ''
              }`}
            >
              <fact.icon
                className="w-4 h-4 mt-1 shrink-0 text-[var(--event-accent-text)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--event-text-muted)]">
                  {fact.label}
                </p>
                <p className="mt-1 text-[13.5px] leading-[1.55] font-medium text-[var(--event-text)]">
                  {fact.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial opening with an asymmetric photo study */}
      <section className="dp-section border-b border-[var(--event-border)]">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <ScrollSectionReveal className="lg:col-span-6 lg:sticky lg:top-24">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--event-accent-text)] mb-4">
              {language === 'hi' ? 'देव पैलेस का तरीका' : 'THE DEV PALACE WAY'}
            </p>
            <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.015em] text-[var(--event-text)]">
              {story?.introHeading || event.title}
            </h2>
            <div className="mt-6 space-y-4">
              {(story?.introParagraphs || [event.description]).map((paragraph, idx) => (
                <p
                  key={paragraph.slice(0, 36)}
                  data-speakable={idx === 0 ? true : undefined}
                  className={`leading-[1.78] text-[var(--event-text-secondary)] ${
                    idx === 0 ? 'text-[16.5px] sm:text-[17.5px]' : 'text-[15px]'
                  }`}
                >
                  {paragraph}
                </p>
              ))}
            </div>
            {story ? (
              <blockquote
                className="mt-7 border-l-2 pl-5 py-1"
                style={{ borderColor: 'var(--event-detail)' }}
              >
                <p className="font-display text-[clamp(1.25rem,2vw,1.55rem)] italic leading-[1.45] text-[var(--event-text)]">
                  “{story.pullQuote}”
                </p>
                <footer className="mt-2 text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--event-text-muted)]">
                  {story.pullQuoteNote}
                </footer>
              </blockquote>
            ) : null}
          </ScrollSectionReveal>

          <ScrollSectionReveal delay={0.1} className="lg:col-span-6">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
              {galleryItems.slice(0, 3).map((item, idx) => {
                const storyItem = storyGallery[idx];
                return (
                  <figure
                    key={item.id + idx}
                    className={idx === 0 ? 'col-span-2 sm:col-span-3 sm:row-span-2' : 'col-span-1 sm:col-span-2'}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      aria-label={`${copy.common.openGallery}: ${resolveMediaAlt(item, language)}`}
                      className={`group relative block w-full overflow-hidden rounded-[12px] border border-[var(--event-border)] cursor-pointer ${
                        idx === 0 ? 'aspect-[4/5]' : 'aspect-[4/3]'
                      }`}
                    >
                      <BrandImage
                        media={item}
                        className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        showSampleTag
                      />
                    </button>
                    <figcaption className="mt-2.5 flex items-start justify-between gap-2">
                      <span className="text-[11.5px] leading-[1.5] text-[var(--event-text-secondary)]">
                        {storyItem?.caption || item.caption}
                      </span>
                      <span className="shrink-0 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[var(--event-text-muted)]">
                        {language === 'hi' ? 'उदाहरण' : 'Illustrative'}
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--event-border)] pt-4">
              <div className="flex items-center gap-2.5">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--event-text-muted)]">
                  {language === 'hi' ? 'रंग' : 'Palette'}
                </span>
                <PaletteSwatches
                  accentHex={theme.accentHex}
                  surfaceHex={theme.surfaceHex}
                  detailHex={theme.detailHex}
                  borderHex={theme.borderHex}
                />
              </div>
              <p className="text-[11.5px] text-[var(--event-text-muted)]">
                {language === 'hi' ? PALETTE_HI[event.themeKey] : theme.paletteDescriptors.join(' · ')}
              </p>
            </div>
          </ScrollSectionReveal>
        </div>
      </section>

      {/* Ceremony day: an index on the left, a single changing image and note on the right */}
      {flowSteps.length > 0 ? (
        <section
          className="dp-section border-b border-[var(--event-border)]"
          style={{ backgroundImage: 'var(--event-band-grad)' }}
        >
          <div className="dp-container">
            <ScrollSectionReveal className="max-w-3xl">
              <SectionHeading
                eyebrow={flowCopy.eyebrow}
                title={flowCopy.title}
                description={flowCopy.description}
              />
            </ScrollSectionReveal>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-5 border-t border-[var(--event-border)]">
                {flowSteps.map((step, idx) => {
                  const isSelected = idx === safeFlowIdx;
                  return (
                    <button
                      key={step.phase + step.title}
                      type="button"
                      onClick={() => setActiveFlowIdx(idx)}
                      aria-pressed={isSelected}
                      className={`w-full text-left border-b border-[var(--event-border)] py-5 sm:py-6 transition-colors cursor-pointer group ${
                        isSelected ? 'bg-[var(--event-panel-bg)]' : 'hover:bg-[var(--event-panel-bg)]/60'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] tabular-nums transition-colors ${
                            isSelected
                              ? 'border-transparent bg-[var(--event-accent)] text-[var(--event-btn-text)]'
                              : 'border-[var(--event-border)] text-[var(--event-accent-text)]'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--event-text-muted)]">
                            {step.phase}
                          </span>
                          <span className="mt-1 block font-display text-[clamp(1.2rem,1.8vw,1.55rem)] font-semibold leading-[1.25] text-[var(--event-text)]">
                            {step.title}
                          </span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 lg:sticky lg:top-24">
                <AnimatePresence mode="wait">
                  {selectedStep ? (
                    <motion.article
                      key={selectedStep.phase}
                      initial={{ opacity: 0.3, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0.2, y: -6 }}
                      transition={{ duration: 0.24, ease: DP_EASE }}
                      className="overflow-hidden rounded-[18px] border border-[var(--event-border)] shadow-[var(--dp-shadow-sm)]"
                      style={{ backgroundColor: 'var(--event-panel-bg)' }}
                    >
                      <div className="relative aspect-[16/10]">
                        <BrandImage
                          media={galleryItems[(safeFlowIdx + 1) % Math.max(galleryItems.length, 1)] || heroImage}
                          fallbackLabel={selectedStep.title}
                          showSampleTag
                        />
                        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" aria-hidden="true" />
                        <p className="absolute bottom-4 left-5 right-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                          {flowCopy.panelEyebrow} · {selectedStep.phase}
                        </p>
                      </div>
                      <div className="p-6 sm:p-8">
                        <h3 className="font-display text-[clamp(1.65rem,2.6vw,2.15rem)] font-semibold leading-[1.18] text-[var(--event-text)]">
                          {selectedStep.title}
                        </h3>
                        <p className="mt-3 text-[15px] leading-[1.75] text-[var(--event-text-secondary)]">
                          {selectedStep.description}
                        </p>
                        {selectedStep.spaceFit ? (
                          <div className="mt-5 flex items-start justify-between gap-4 border-t border-[var(--event-border)] pt-4">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--event-text-muted)]">
                                {flowCopy.recommended}
                              </p>
                              <p className="mt-1 text-[13.5px] font-semibold text-[var(--event-accent-text)]">
                                {selectedStep.spaceFit}
                              </p>
                            </div>
                            <AppLink
                              to={`/book-now?event=${encodeURIComponent(`${event.title} (${selectedStep.title})`)}`}
                              className="shrink-0 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--event-accent-text)] hover:underline"
                            >
                              {flowCopy.enquire}
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </AppLink>
                          </div>
                        ) : null}
                      </div>
                    </motion.article>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Planning notes as an editorial list, not a grid of generic feature cards */}
      {story?.notes?.length ? (
        <section className="dp-section border-b border-[var(--event-border)]">
          <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <ScrollSectionReveal className="lg:col-span-4">
              <SectionHeading eyebrow={notesCopy.eyebrow} title={notesCopy.title} />
            </ScrollSectionReveal>
            <ScrollSectionReveal delay={0.08} className="lg:col-span-8 border-t border-[var(--event-border)]">
              {story.notes.map((note, idx) => (
                <article
                  key={note.title}
                  className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[4rem_1fr] gap-4 sm:gap-7 border-b border-[var(--event-border)] py-6 sm:py-7"
                >
                  <span className="font-mono text-[12px] tabular-nums text-[var(--event-detail)] pt-1">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-display text-[clamp(1.2rem,1.8vw,1.5rem)] font-semibold leading-[1.3] text-[var(--event-text)]">
                      {note.title}
                    </h3>
                    <p className="mt-2 max-w-[65ch] text-[14.5px] leading-[1.75] text-[var(--event-text-secondary)]">
                      {note.body}
                    </p>
                  </div>
                </article>
              ))}
            </ScrollSectionReveal>
          </div>
        </section>
      ) : null}

      {/* Companion functions with image-led links */}
      {companionEvents.length > 0 ? (
        <section
          className="dp-section border-b border-[var(--event-border)]"
          style={{ backgroundImage: 'var(--event-band-grad)' }}
        >
          <div className="dp-container">
            <ScrollSectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
              <div className="max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--event-accent-text)] mb-2.5">
                  {companionCopy.eyebrow}
                </p>
                <h2 className="font-display text-[clamp(1.9rem,2.9vw,2.6rem)] font-semibold leading-[1.15] text-[var(--event-text)]">
                  {companionCopy.title}
                </h2>
              </div>
              <AppLink
                to="/events"
                className="group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--event-accent-text)] hover:underline whitespace-nowrap shrink-0"
              >
                {companionCopy.all}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </AppLink>
            </ScrollSectionReveal>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {companionEvents.slice(0, 3).map((comp) => {
                const compTheme = EVENT_THEMES[comp.themeKey];
                const compStory = resolveEventStory(comp.themeKey, language);
                const compImage = mediaById.get(comp.imageId) || data.media[0];
                const compPath = comp.dedicatedPath || getEventPath(comp);
                return (
                  <StaggerCard key={comp.id}>
                    <article className="h-full group">
                      <AppLink
                        to={compPath}
                        className="relative block aspect-[4/3] overflow-hidden rounded-[14px] border border-[var(--event-border)]"
                        aria-label={`${companionCopy.cta}: ${comp.title}`}
                      >
                        <BrandImage
                          media={compImage}
                          fallbackLabel={comp.title}
                          showSampleTag
                          className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <span
                          className="absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] backdrop-blur-sm"
                          style={{ backgroundColor: 'rgba(18, 8, 14, 0.58)', color: '#FFFDF9' }}
                        >
                          {labelFor(comp.themeKey, language)}
                        </span>
                      </AppLink>
                      <h3 className="mt-4 font-display text-[clamp(1.25rem,1.8vw,1.5rem)] font-semibold leading-[1.3] text-[var(--event-text)]">
                        {compStory?.heroTitle || comp.title}
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-[1.7] text-[var(--event-text-secondary)]">
                        {compStory?.heroDescription || comp.summary}
                      </p>
                      <AppLink
                        to={compPath}
                        className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold hover:underline"
                        style={{ color: compTheme.readableTextHex }}
                      >
                        {companionCopy.cta}
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </AppLink>
                    </article>
                  </StaggerCard>
                );
              })}
            </StaggerGrid>
          </div>
        </section>
      ) : null}

      {/* Photographic finish */}
      {galleryItems.length > 0 ? (
        <section className="dp-section border-b border-[var(--event-border)]">
          <div className="dp-container">
            <ScrollSectionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--event-accent-text)] mb-2.5">
                  {galleryCopy.eyebrow}
                </p>
                <h2 className="font-display text-[clamp(1.9rem,2.9vw,2.6rem)] font-semibold leading-[1.15] text-[var(--event-text)]">
                  {galleryCopy.title}
                </h2>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-[var(--event-text-secondary)]">
                  {galleryCopy.description}
                </p>
              </div>
              <AppLink
                to="/gallery"
                className="group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--event-accent-text)] hover:underline whitespace-nowrap shrink-0"
              >
                {galleryCopy.open}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </AppLink>
            </ScrollSectionReveal>

            <div className="grid md:grid-cols-12 gap-4">
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="group md:col-span-7 relative aspect-[4/3] md:aspect-[16/12] overflow-hidden rounded-[16px] border border-[var(--event-border)] cursor-pointer"
                aria-label={`${copy.common.openGallery}: ${
                  galleryItems[0]
                    ? resolveMediaAlt(galleryItems[0], language)
                    : labelFor(event.themeKey, language)
                }`}
              >
                <BrandImage
                  media={galleryItems[0]}
                  fallbackLabel={event.title}
                  showSampleTag
                  className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </button>
              <div className="md:col-span-5 grid grid-cols-2 md:grid-cols-1 gap-4">
                {galleryItems.slice(1, 3).map((item, idx) => (
                  <button
                    key={item.id + idx}
                    type="button"
                    onClick={() => setLightboxIdx(idx + 1)}
                    className="group relative aspect-[4/3] overflow-hidden rounded-[16px] border border-[var(--event-border)] cursor-pointer"
                    aria-label={`${copy.common.openGallery}: ${resolveMediaAlt(item, language)}`}
                  >
                    <BrandImage
                      media={item}
                      className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      showSampleTag
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Real questions, with the same honest confirmation boundary as the rest of the site */}
      {eventFaqs.length > 0 ? (
        <section
          className="dp-section border-b border-[var(--event-border)]"
          style={{ backgroundColor: 'var(--event-surface-alt)' }}
        >
          <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <ScrollSectionReveal className="lg:col-span-5 lg:sticky lg:top-24">
              <SectionHeading
                eyebrow={faqCopy.eyebrow}
                title={faqCopy.title}
                description={faqCopy.description}
              />
            </ScrollSectionReveal>

            <ScrollSectionReveal
              delay={0.08}
              className="lg:col-span-7 divide-y divide-[var(--event-border)] border-y border-[var(--event-border)]"
            >
              {eventFaqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
                    <span className="font-display text-[clamp(1.1rem,1.6vw,1.3rem)] font-semibold leading-[1.4] text-[var(--event-text)]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className="w-5 h-5 mt-0.5 shrink-0 text-[var(--event-accent-text)] transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-3 max-w-[70ch] text-[14.5px] leading-[1.75] text-[var(--event-text-secondary)]">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </ScrollSectionReveal>
          </div>
        </section>
      ) : null}

      {/* Enquiry: the only conversion panel, kept quiet and practical */}
      <section
        className="dp-section"
        style={{
          backgroundImage: `radial-gradient(620px circle at 15% 20%, var(--event-glow), transparent 70%), var(--event-band-grad)`,
        }}
      >
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <ScrollSectionReveal className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <SectionHeading
              eyebrow={language === 'hi' ? 'बातचीत शुरू करें' : 'START A CONVERSATION'}
              title={language === 'hi' ? 'अपने उत्सव के बारे में बताइए।' : 'Tell us about your celebration.'}
              description={
                language === 'hi'
                  ? 'अपनी पसंदीदा तारीख और अनुमानित मेहमानों की संख्या साझा करें। टीम स्पेस, समय और अगले कदम सीधे समझाएगी।'
                  : 'Share your preferred date and an approximate guest count. The team will explain the space, timings, and next steps directly.'
              }
            />
            <ul className="space-y-3 text-[14.5px] text-[var(--event-text-secondary)]">
              {(story?.notes || []).slice(0, 2).map((note) => (
                <li key={note.title} className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 shrink-0 mt-1 text-[var(--event-accent-text)]"
                    aria-hidden="true"
                  />
                  <span>{note.title}</span>
                </li>
              ))}
            </ul>
            <div
              className="p-5 rounded-[14px] border border-[var(--event-border)] text-[13.5px] leading-[1.7] text-[var(--event-text-secondary)]"
              style={{ backgroundImage: 'var(--event-highlight-card)' }}
            >
              {language === 'hi'
                ? `देव पैलेस एक बैंक्वेट वेन्यू है। सजावट, बैठक या खानपान की विशेष ज़रूरतें मालिक ${data.business.ownerName || 'प्रबंधन'} और टीम के साथ आपकी विज़िट के दौरान सीधे तय की जा सकती हैं।`
                : `Dev Palace operates as a banquet venue. Specific decoration, seating, or catering requirements can be reviewed directly with owner ${data.business.ownerName || 'management'} and team during your visit.`}
            </div>
            <div className="flex flex-wrap gap-4 text-[13px] font-semibold text-[var(--event-accent-text)]">
              <AppLink to="/contact" className="hover:underline">
                {language === 'hi' ? 'संपर्क एवं पता' : 'Contact & location'}
              </AppLink>
              <AppLink to="/gallery" className="hover:underline">
                {language === 'hi' ? 'वेन्यू की तस्वीरें' : 'Venue photographs'}
              </AppLink>
            </div>
          </ScrollSectionReveal>

          <ScrollSectionReveal
            delay={0.08}
            style={{ backgroundColor: 'var(--event-panel-bg)' }}
            className="lg:col-span-7 backdrop-blur-sm rounded-[18px] border border-[var(--event-border)] p-6 sm:p-8 shadow-[var(--dp-shadow-md)]"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--event-accent-text)] mb-1.5">
                  {label} {language === 'hi' ? 'पूछताछ' : 'ENQUIRY'}
                </p>
                <h2 className="font-display text-[28px] font-semibold leading-tight text-[var(--event-text)]">
                  {language === 'hi' ? 'उपलब्धता और विज़िट का अनुरोध' : 'Request availability & a visit'}
                </h2>
              </div>
              <div className="text-[var(--event-accent-text)] opacity-90 shrink-0" aria-hidden="true">
                <CeremonyMotif themeKey={event.themeKey} className="w-11 h-11" />
              </div>
            </div>
            <EnquiryForm
              spaces={data.spaces}
              events={data.events}
              pages={data.pages}
              defaultEventType={event.title}
              whatsappNumber={resolveWhatsAppNumber(data.contact)}
              venueName={data.business.brandName}
            />
          </ScrollSectionReveal>
        </div>
      </section>

      <LightboxModal
        items={galleryItems}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
