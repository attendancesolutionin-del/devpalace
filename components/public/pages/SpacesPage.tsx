'use client';

import React from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { BrandImage, HeroSecondaryButton, PhotoHero, PrimaryButton, SectionHeading } from '../ui/BrandUi';
import { EditorialParallaxFrame, ScrollSectionReveal, StaggerCard, StaggerGrid } from '../ui/MotionPrimitives';
import { AppLink } from '../../../lib/app-nav';
import { useLanguage } from '../../../lib/i18n';
import { getTranslatedSpace } from '../../../lib/spaces-hi';
import { resolveSpacesIndexGuide } from '../../../lib/spaces-index-content';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function SpacesPage({ data }: { data: PublicSiteBootstrap }) {
  const { spaces, media } = data;
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const guide = resolveSpacesIndexGuide(language);
  const mediaById = new Map(media.map((m) => [m.id, m]));
  const heroPhoto =
    (spaces[0] ? mediaById.get(spaces[0].heroImageId || spaces[0].imageId) : undefined) ||
    media.find((m) => m.category === 'banquet-hall') ||
    media[0];

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={heroPhoto}
        fallbackLabel={isHindi ? 'देव पैलेस बैंक्वेट स्पेस' : 'Dev Palace Banquet Spaces'}
        breadcrumbs={[{ label: isHindi ? 'होम' : 'Home', to: '/' }, { label: isHindi ? 'बैंक्वेट स्पेस' : 'Banquet Spaces' }]}
        eyebrow={isHindi ? 'बैंक्वेट स्पेस · खोराबर, गोरखपुर' : 'BANQUET SPACES · KHORABAR, GORAKHPUR'}
        title={isHindi ? 'गोरखपुर में एसी बैंक्वेट हॉल और खुला लॉन।' : 'An AC banquet hall and open-air lawn in Gorakhpur.'}
        description={
          isHindi
            ? 'एक ही खोराबर पते पर दो सेटिंग: रिसेप्शन और औपचारिक रस्मों के लिए वातानुकूलित हॉल, और बारात स्वागत, हल्दी व शाम के कार्यक्रमों के लिए खुला लॉन। क्षमता और सेटअप की पुष्टि सीधे प्रबंधन से होती है।'
            : 'Two settings at one Khorabar address: an air-conditioned hall for receptions and formal rituals, and an open-air lawn for baraat welcomes, Haldi and evening functions. Capacity and setup are confirmed directly with management.'
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <PrimaryButton to="/book-now">
            <span>{isHindi ? 'उपलब्धता के लिए पूछें' : 'Enquire for Availability'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </PrimaryButton>
          <HeroSecondaryButton to="/gallery">
            {isHindi ? 'फ़ोटो गैलरी देखें' : 'View Venue Gallery'}
          </HeroSecondaryButton>
        </div>
      </PhotoHero>

      <section className="dp-section">
        <div className="dp-container space-y-14">
          {spaces.map((space, idx) => {
            const img = mediaById.get(space.imageId);
            const translated = getTranslatedSpace(space.id, language);
            const reverse = idx % 2 === 1;
            return (
              <ScrollSectionReveal key={space.id} delay={idx * 0.08}>
                <article className="group bg-[var(--dp-white)]/92 backdrop-blur-xs rounded-[18px] border border-[var(--dp-border)] overflow-hidden shadow-[var(--dp-shadow-sm)] hover:shadow-[var(--dp-shadow-md)] transition-shadow duration-200 grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <EditorialParallaxFrame
                    offset={14}
                    className={`lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[390px] ${reverse ? 'lg:order-2' : ''}`}
                  >
                    <BrandImage
                      media={img}
                      fallbackLabel={translated?.name || space.name}
                      showSampleTag
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </EditorialParallaxFrame>
                  <div className="lg:col-span-6 p-5 sm:p-10 flex flex-col justify-center">
                    <div className="text-[12px] font-medium text-[var(--dp-text-muted)] flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                      <span>
                        {translated
                          ? translated.category
                          : space.category === 'ac-hall'
                            ? 'Indoor AC Hall'
                            : 'Open-Air Lawn'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isHindi
                          ? 'क्षमता की पुष्टि पूछताछ पर'
                          : space.capacityNote || 'Capacity confirmed on enquiry'}
                      </span>
                    </div>
                    <h2 className="font-display text-[clamp(1.85rem,2.6vw,2.45rem)] font-semibold leading-[1.12] text-[var(--dp-text)]">
                      {translated?.name || space.name}
                    </h2>
                    <p className="mt-4 text-[15px] leading-[1.75] text-[var(--dp-text-secondary)]">
                      {translated?.description || space.description}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-[14px] text-[var(--dp-text-secondary)]">
                      {(translated?.features || space.features).map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[var(--dp-berry)] shrink-0 mt-1" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <PrimaryButton to={`/banquet-spaces/${space.slug}`}>
                        <span>{isHindi ? 'स्पेस देखें और पूछें' : 'View Space & Enquire'}</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
                      </PrimaryButton>
                    </div>
                  </div>
                </article>
              </ScrollSectionReveal>
            );
          })}
        </div>
      </section>

      <section
        id="space-guide"
        className="dp-section border-t border-[var(--dp-border)]"
        style={{ backgroundColor: 'var(--event-panel-bg)' }}
      >
        <div className="dp-container space-y-16">
          <ScrollSectionReveal>
            <SectionHeading
              eyebrow={guide.compareEyebrow}
              title={guide.compareTitle}
              description={guide.compareIntro}
            />
            <StaggerGrid className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {guide.compareCards.map((card) => (
                <StaggerCard key={card.title}>
                  <article className="h-full flex flex-col rounded-[18px] border border-[var(--dp-border)] bg-[var(--dp-white)]/94 p-7 shadow-[var(--dp-shadow-xs)]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dp-gold-text)]">
                      {card.eyebrow}
                    </p>
                    <h3 className="mt-3 font-display text-[1.4rem] font-semibold leading-[1.22] text-[var(--dp-text)]">
                      {card.title}
                    </h3>
                    <p className="mt-3 flex-1 text-[14.5px] leading-[1.75] text-[var(--dp-text-secondary)]">
                      {card.body}
                    </p>
                    <AppLink
                      to={card.link.href}
                      className="group mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--dp-berry)] hover:underline"
                    >
                      {card.link.label}
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </AppLink>
                  </article>
                </StaggerCard>
              ))}
            </StaggerGrid>
          </ScrollSectionReveal>

          <ScrollSectionReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                <SectionHeading
                  eyebrow={guide.checklistEyebrow}
                  title={guide.checklistTitle}
                  description={guide.checklistIntro}
                />
              </div>
              <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-5">
                {guide.checklist.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-[14px] leading-[1.7] text-[var(--dp-text-secondary)]"
                  >
                    <Check className="w-4 h-4 text-[var(--dp-berry)] shrink-0 mt-1" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollSectionReveal>

          <ScrollSectionReveal>
            <div className="rounded-[18px] border border-[var(--dp-border)] bg-[var(--dp-white)]/94 p-7 sm:p-10 shadow-[var(--dp-shadow-xs)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--dp-gold-text)]">
                  {guide.localEyebrow}
                </p>
                <h2 className="mt-3 font-display text-[clamp(1.7rem,2.4vw,2.25rem)] font-semibold leading-[1.15] text-[var(--dp-text)]">
                  {guide.localTitle}
                </h2>
              </div>
              <div className="lg:col-span-8 space-y-4">
                {guide.localParagraphs.map((paragraph) => (
                  <p key={paragraph} className="text-[14.5px] leading-[1.8] text-[var(--dp-text-secondary)]">
                    {paragraph}
                  </p>
                ))}
                <AppLink
                  to={guide.localLink.href}
                  className="group inline-flex items-center gap-1.5 pt-1 text-[13.5px] font-semibold text-[var(--dp-berry)] hover:underline"
                >
                  {guide.localLink.label}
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

      <section id="faq" className="dp-section">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={guide.faqEyebrow}
              title={guide.faqTitle}
              description={guide.faqIntro}
            />
          </div>
          <div className="lg:col-span-7 space-y-3">
            {guide.faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-[14px] border border-[var(--dp-border)] bg-[var(--dp-white)]/94 shadow-[var(--dp-shadow-xs)]"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-5 text-left [&::-webkit-details-marker]:hidden">
                  <h3 className="text-[15px] font-semibold leading-[1.45] text-[var(--dp-text)]">
                    {faq.question}
                  </h3>
                  <ChevronDown
                    className="w-4 h-4 mt-1 shrink-0 text-[var(--dp-gold-text)] transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="px-5 pb-5 text-[14px] leading-[1.75] text-[var(--dp-text-secondary)]">
                  {faq.answer}
                </p>
              </details>
            ))}
            <div className="pt-4">
              <PrimaryButton to="/book-now">
                <span>{isHindi ? 'तारीख की उपलब्धता पूछें' : 'Check Date Availability'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PrimaryButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
