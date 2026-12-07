'use client';

import React from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { HeroSecondaryButton, PhotoHero, PrimaryButton, SectionHeading } from '../ui/BrandUi';
import { EnquiryForm } from '../forms/EnquiryForm';
import { useLanguage } from '../../../lib/i18n';
import { getTranslatedSpace } from '../../../lib/spaces-hi';
import { resolveSpaceGuide } from '../../../lib/space-page-content';
import { resolveWhatsAppNumber } from '../../../lib/whatsapp';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function SpaceDetailPage({ data, slug }: { data: PublicSiteBootstrap; slug: string }) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const space = data.spaces.find((s) => s.slug === slug);
  if (!space) {
    return (
      <PhotoHero
        media={data.media[0]}
        fallbackLabel={isHindi ? 'देव पैलेस बैंक्वेट स्पेस' : 'Dev Palace Banquet Spaces'}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          { label: isHindi ? 'बैंक्वेट स्पेस' : 'Banquet Spaces', to: '/banquet-spaces' },
          { label: isHindi ? 'नहीं मिला' : 'Not Found' },
        ]}
        eyebrow={isHindi ? 'बैंक्वेट स्पेस' : 'BANQUET SPACES'}
        title={isHindi ? 'यह स्पेस नहीं मिला' : 'Space Not Found'}
        description={
          isHindi
            ? 'आपने जिस बैंक्वेट स्पेस के लिए पूछा है, वह अभी उपलब्ध या प्रकाशित नहीं है।'
            : 'The banquet space you requested is unavailable or unpublished.'
        }
        maxWidthClass="max-w-2xl"
      >
        <PrimaryButton to="/banquet-spaces">
          {isHindi ? 'सभी बैंक्वेट स्पेस देखें' : 'View All Banquet Spaces'}
        </PrimaryButton>
      </PhotoHero>
    );
  }

  const mediaById = new Map(data.media.map((m) => [m.id, m]));
  const img = mediaById.get(space.heroImageId || space.imageId) || data.media[0];
  const translated = getTranslatedSpace(space.id, language);
  const displayName = translated?.name || space.name;
  const guide = resolveSpaceGuide(space.slug, language);

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={img}
        fallbackLabel={displayName}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          { label: isHindi ? 'बैंक्वेट स्पेस' : 'Banquet Spaces', to: '/banquet-spaces' },
          { label: displayName },
        ]}
        eyebrow={
          translated
            ? translated.category
            : space.category === 'ac-hall'
              ? 'AIR-CONDITIONED HALL'
              : 'OPEN-AIR LAWN'
        }
        title={translated ? `${displayName} — ${data.business.city}` : `${displayName} in ${data.business.city}`}
        description={translated?.description || space.description}
        metaSlot={
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px] text-[#E8C98C]">
            <span>
              {isHindi
                ? 'क्षमता की पुष्टि पूछताछ पर'
                : space.capacityNote || 'Capacity confirmed on enquiry'}
            </span>
            {space.dimensionsNote ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{space.dimensionsNote}</span>
              </>
            ) : null}
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <PrimaryButton to={`/book-now?space=${encodeURIComponent(space.name)}`}>
            <span>{isHindi ? 'उपलब्धता के लिए पूछें' : 'Request Availability'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </PrimaryButton>
          <HeroSecondaryButton to="/banquet-spaces">
            {isHindi ? 'सभी स्पेस' : 'All Banquet Spaces'}
          </HeroSecondaryButton>
        </div>
      </PhotoHero>

      <section className="dp-section">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-[var(--dp-white)] rounded-[18px] border border-[var(--dp-border)] p-6 sm:p-9 shadow-[var(--dp-shadow-xs)] space-y-6">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--dp-gold-text)] mb-2">
                {isHindi ? 'स्पेस का अवलोकन' : 'SPACE OVERVIEW'}
              </p>
              <h2 className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-semibold leading-[1.14] text-[var(--dp-text)]">
                {isHindi ? 'व्यवस्था और पुष्ट जानकारी' : 'Arrangements & verified highlights'}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.75] text-[var(--dp-text-secondary)]">
                {translated?.description || space.description}
              </p>
            </div>

            <div className="pt-5 border-t border-[var(--dp-border)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
              <div className="p-4 rounded-[12px] bg-[var(--dp-ivory)] border border-[var(--dp-border)]">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--dp-text-muted)] mb-1">
                  {isHindi ? 'क्षमता संबंधी जानकारी' : 'Capacity Guidance'}
                </span>
                <span className="font-medium text-[var(--dp-text)]">
                  {isHindi ? 'पूछताछ पर पुष्टि' : space.capacityNote || 'Confirmed on enquiry'}
                </span>
              </div>
              {space.dimensionsNote ? (
                <div className="p-4 rounded-[12px] bg-[var(--dp-ivory)] border border-[var(--dp-border)]">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--dp-text-muted)] mb-1">
                    {isHindi ? 'माप' : 'Dimensions'}
                  </span>
                  <span className="font-medium text-[var(--dp-text)]">{space.dimensionsNote}</span>
                </div>
              ) : null}
            </div>

            <div className="pt-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--dp-text-muted)] mb-3">
                {isHindi ? 'मुख्य बातें' : 'Key Features'}
              </p>
              <ul className="space-y-3 text-[15px] text-[var(--dp-text-secondary)]">
                {(translated?.features || space.features).map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--dp-berry)] shrink-0 mt-1" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[var(--dp-cream)] rounded-[18px] border border-[var(--dp-border)] p-6 sm:p-8 shadow-[var(--dp-shadow-sm)]">
            <h2 className="font-display text-[26px] font-semibold text-[var(--dp-text)] mb-1">
              {isHindi ? `${displayName} के बारे में पूछें` : `Enquire for ${space.name}`}
            </h2>
            <p className="text-[14px] text-[var(--dp-text-secondary)] mb-5">
              {isHindi
                ? 'अपनी पसंदीदा तारीख बताएँ और वेन्यू को आकर देखने का समय तय करें।'
                : 'Ask about your preferred date and arrange an in-person walkthrough.'}
            </p>
            <EnquiryForm
              spaces={data.spaces}
              events={data.events}
              pages={data.pages}
              defaultVenuePreference={space.name}
              whatsappNumber={resolveWhatsAppNumber(data.contact)}
              venueName={data.business.brandName}
              compact
            />
          </div>
        </div>
      </section>

      {guide ? (
        <section
          id='space-planning-guide'
          aria-label={guide.heading}
          className='dp-section border-t border-[var(--dp-border)] bg-[var(--dp-white)]'
        >
          <div className='dp-container'>
            <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start'>
              <div className='lg:col-span-5 lg:sticky lg:top-24'>
                <SectionHeading
                  eyebrow={guide.eyebrow}
                  title={guide.heading}
                  description={guide.lead}
                />

                <div className='mt-8 rounded-[18px] bg-[var(--dp-espresso)] p-6 sm:p-7 text-[var(--dp-cream)] shadow-[var(--dp-shadow-sm)]'>
                  <h3 className='font-display text-[1.5rem] font-semibold leading-[1.25]'>
                    {guide.ctaHeading}
                  </h3>
                  <p className='mt-2.5 text-[14px] leading-[1.7] text-[var(--dp-cream)]/78'>
                    {guide.ctaBody}
                  </p>
                  <div className='mt-5'>
                    <PrimaryButton to={`/book-now?space=${encodeURIComponent(space.name)}`}>
                      <span>{isHindi ? 'तारीख की उपलब्धता पूछें' : 'Check Date Availability'}</span>
                      <ArrowRight className='w-4 h-4' aria-hidden='true' />
                    </PrimaryButton>
                  </div>
                  <p className='mt-4 text-[12.5px] leading-[1.65] text-[var(--dp-cream)]/65'>
                    {guide.note}
                  </p>
                </div>
              </div>

              <div className='lg:col-span-7 space-y-5'>
                {guide.sections.map((section, index) => (
                  <article
                    key={section.heading}
                    className='rounded-[20px] border border-[var(--dp-border)] bg-[var(--dp-ivory)] p-6 sm:p-8 shadow-[var(--dp-shadow-xs)]'
                  >
                    <div className='flex items-center gap-3'>
                      <span className='inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--dp-gold)]/40 bg-[var(--dp-white)] text-[12px] font-semibold text-[var(--dp-gold-text)]'>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <p className='text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dp-text-muted)]'>
                        {section.eyebrow}
                      </p>
                    </div>

                    <h3 className='mt-4 font-display text-[clamp(1.35rem,2.2vw,1.75rem)] font-semibold leading-[1.25] text-[var(--dp-text)]'>
                      {section.heading}
                    </h3>
                    <div className='mt-3.5 space-y-3 text-[15px] leading-[1.78] text-[var(--dp-text-secondary)]'>
                      {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>

                    <div className='mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3'>
                      {section.points.map((point) => (
                        <div
                          key={point.title}
                          className='rounded-[12px] border border-[var(--dp-border)] bg-[var(--dp-white)] p-4'
                        >
                          <p className='text-[12.5px] font-semibold text-[var(--dp-text)]'>{point.title}</p>
                          <p className='mt-1.5 text-[13px] leading-[1.65] text-[var(--dp-text-secondary)]'>
                            {point.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className='mt-12 sm:mt-14 rounded-[20px] border border-[var(--dp-border)] bg-[var(--dp-ivory)] p-6 sm:p-8 lg:p-10'>
              <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12'>
                <div className='lg:col-span-4'>
                  <p className='text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--dp-gold-text)] mb-2'>
                    FAQ
                  </p>
                  <h2 className='font-display text-[clamp(1.7rem,2.5vw,2.1rem)] font-semibold leading-[1.18] text-[var(--dp-text)]'>
                    {isHindi ? 'अक्सर पूछे जाने वाले सवाल' : 'Questions families ask'}
                  </h2>
                  <p className='mt-3 text-[14px] leading-[1.7] text-[var(--dp-text-secondary)]'>
                    {isHindi
                      ? 'हॉल या लॉन चुनने से जुड़े सवाल — जवाब सीधे वेन्यू टीम से पुष्ट किए जाते हैं।'
                      : 'Questions about choosing a hall or lawn — every arrangement is confirmed by the venue team.'}
                  </p>
                </div>

                <div className='lg:col-span-8 divide-y divide-[var(--dp-border)]'>
                  {guide.faqs.map((faq) => (
                    <details key={faq.question} className='group py-5 first:pt-0 last:pb-0'>
                      <summary className='flex cursor-pointer list-none items-start justify-between gap-4 text-left marker:content-none'>
                        <span className='font-display text-[17px] font-semibold leading-[1.4] text-[var(--dp-text)] sm:text-[18px]'>
                          {faq.question}
                        </span>
                        <ChevronDown
                          className='mt-0.5 h-5 w-5 shrink-0 text-[var(--dp-gold-text)] transition-transform duration-200 group-open:rotate-180'
                          aria-hidden='true'
                        />
                      </summary>
                      <p className='mt-3 pr-8 text-[14.5px] leading-[1.75] text-[var(--dp-text-secondary)]'>
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
