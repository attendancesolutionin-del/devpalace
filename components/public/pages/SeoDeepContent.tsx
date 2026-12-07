'use client';

import { AppLink } from '../../../lib/app-nav';
import { SectionHeading } from '../ui/BrandUi';
import { getVenueDirectionsUrl } from '../../../lib/venue-links';
import { resolveDeepContent } from '../../../lib/seo-content';
import { resolveDeepContentHi } from '../../../lib/seo-content-hi';
import { useLanguage } from '../../../lib/i18n';
import { normalizePageSlug, trackContactCta } from '../../../lib/whatsapp';
import { getVenueLandmark } from '../../../lib/site-copy';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function SeoDeepContent({
  data,
  pathname,
}: {
  data: PublicSiteBootstrap;
  pathname: string;
}) {
  const { language } = useLanguage();
  const pageSlug = normalizePageSlug(pathname);
  const onCallClick = () => trackContactCta('call', language, pageSlug);
  const isHindi = language === 'hi';
  const content = isHindi ? resolveDeepContentHi(pathname) : resolveDeepContent(pathname);
  if (!content) return null;

  const directionsUrl = getVenueDirectionsUrl(data.business);
  const displayLandmark = getVenueLandmark(
    language,
    data.business.landmark || data.business.city,
  );

  return (
    <section
      id='venue-planning-notes'
      aria-label={content.heading}
      className='dp-section-compact border-t border-[var(--dp-border)] bg-[var(--dp-ivory)]'
    >
      <div className='dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start'>
        <div className='lg:col-span-7 min-w-0'>
          <SectionHeading
            eyebrow={content.eyebrow}
            title={content.heading}
            description={content.intro}
          />

          <div className='mt-10 space-y-10'>
            {content.sections.map((section) => (
              <div key={section.heading}>
                <h3 className='font-display text-[clamp(1.35rem,2vw,1.75rem)] font-semibold leading-[1.25] text-[var(--dp-text)]'>
                  {section.heading}
                </h3>
                <div className='mt-3 space-y-3.5 text-[15.5px] leading-[1.8] text-[var(--dp-text-secondary)]'>
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
                <ul className='mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
                  {section.points.map((point) => (
                    <li
                      key={point.title}
                      className='p-4 rounded-[12px] bg-[var(--dp-white)] border border-[var(--dp-border)]'
                    >
                      <p className='text-[13.5px] font-semibold text-[var(--dp-text)]'>{point.title}</p>
                      <p className='mt-1.5 text-[13.5px] leading-[1.65] text-[var(--dp-text-secondary)]'>
                        {point.body}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <aside className='lg:col-span-5 space-y-5 min-w-0'>
          <div className='p-6 sm:p-7 rounded-[16px] bg-[var(--dp-white)] border border-[var(--dp-border)] shadow-[var(--dp-shadow-sm)]'>
            <h3 className='font-display text-[1.4rem] font-semibold text-[var(--dp-text)]'>
              {isHindi ? 'आगे देखें' : 'Explore next'}
            </h3>
            <ul className='mt-5 space-y-4'>
              {content.related.map((item) => (
                <li key={item.href}>
                  <AppLink to={item.href} className='group block'>
                    <span className='inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[var(--dp-berry-dark)] underline-offset-4 group-hover:underline'>
                      {item.label}
                    </span>
                    <span className='mt-1 block text-[13.5px] leading-[1.65] text-[var(--dp-text-secondary)]'>
                      {item.note}
                    </span>
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>

          <div className='p-6 sm:p-7 rounded-[16px] bg-[var(--dp-espresso)] text-[var(--dp-cream)]'>
            <h3 className='font-display text-[1.4rem] font-semibold'>
              {isHindi ? 'देव पैलेस · खोराबर' : `${data.business.brandName} · Khorabar`}
            </h3>
            <p className='mt-2 text-[13.5px] leading-[1.7] text-[var(--dp-cream)]/75'>
              {isHindi
                ? `${displayLandmark}। तारीख की पूछताछ के बाद परिवार स्वयं आकर वेन्यू देख सकता है, ताकि टीम आपको पूरा समय दे सके।`
                : `${displayLandmark}. Walkthroughs are arranged after a date enquiry, so the team can give your family undivided attention.`}
            </p>
            <div className='mt-5 flex flex-wrap gap-3'>
              <AppLink
                to='/book-now'
                className='inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full text-[13.5px] font-semibold bg-[var(--dp-gold)] text-[var(--dp-ink)] hover:bg-[var(--dp-champagne)] transition-colors'
              >
                {isHindi ? 'पूछताछ भेजें' : 'Send an enquiry'}
              </AppLink>
              <a
                href={directionsUrl}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full text-[13.5px] font-semibold border border-white/25 text-[var(--dp-cream)] hover:border-[var(--dp-gold)] transition-colors'
              >
                {isHindi ? 'रास्ता देखें' : 'Get directions'}
              </a>
            </div>
            {data.contact.showCallButton && data.contact.displayPhone ? (
              <p className='mt-4 text-[13px] text-[var(--dp-cream)]/75'>
                {isHindi ? 'कॉल करें ' : 'Call '}
                <a
                  href={`tel:${data.contact.callablePhone}`}
                  onClick={onCallClick}
                  className='font-semibold text-[var(--dp-gold)] underline-offset-4 hover:underline'
                >
                  {data.contact.displayPhone}
                </a>
              </p>
            ) : null}
          </div>
        </aside>
      </div>
    </section>
  );
}
