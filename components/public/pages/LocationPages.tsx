'use client';

import { AppLink } from '../../../lib/app-nav';
import {
  HeroSecondaryButton,
  PhotoHero,
  PrimaryButton,
  SectionHeading,
} from '../ui/BrandUi';
import { getVenueDirectionsUrl } from '../../../lib/venue-links';
import { KHORABAR_FAQS, KHORABAR_GUIDE } from '../../../lib/location-content';
import { KHORABAR_FAQS_HI, KHORABAR_GUIDE_HI } from '../../../lib/location-content-hi';
import { useLanguage } from '../../../lib/i18n';
import { useRouter } from '../../../lib/app-nav';
import { normalizePageSlug, trackContactCta } from '../../../lib/whatsapp';
import { getVenueLandmark } from '../../../lib/site-copy';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function KhorabarLocationPage({ data }: { data: PublicSiteBootstrap }) {
  const { language } = useLanguage();
  const { pathname } = useRouter();
  const pageSlug = normalizePageSlug(pathname);
  const onCallClick = () => trackContactCta('call', language, pageSlug);
  const isHindi = language === 'hi';
  const guide = isHindi ? KHORABAR_GUIDE_HI : KHORABAR_GUIDE;
  const faqs = isHindi ? KHORABAR_FAQS_HI : KHORABAR_FAQS;
  const { business, contact, media, spaces } = data;
  const heroImage = media[0];
  const directionsUrl = getVenueDirectionsUrl(business);
  const displayLandmark = getVenueLandmark(
    language,
    business.landmark || 'Rampur Tiraha, Khorabar',
  );
  const addressLine =
    business.addressVerified && business.streetAddress
      ? `${business.streetAddress}${business.pinCode ? ` - ${business.pinCode}` : ''}, ${business.city}, ${business.state}`
      : displayLandmark;

  const facts = [
    {
      label: isHindi ? 'इलाका' : 'Neighbourhood',
      value: isHindi ? 'खोराबर, गोरखपुर, उत्तर प्रदेश' : 'Khorabar, Gorakhpur, Uttar Pradesh',
    },
    { label: isHindi ? 'लैंडमार्क' : 'Landmark', value: displayLandmark },
    {
      label: isHindi ? 'वेन्यू विकल्प' : 'Venue formats',
      value:
        spaces.length > 0
          ? spaces
              .map((space) => (isHindi ? (space.id === 'space-ac-hall' ? 'वातानुकूलित हॉल' : 'खुला लॉन') : space.name))
              .join(' · ')
          : isHindi
            ? 'एसी हॉल और खुला लॉन'
            : 'AC hall and open-air lawn',
    },
    ...(business.showEstablishedYear && business.establishedYear
      ? [{ label: isHindi ? 'मेज़बानी का वर्ष' : 'Hosting celebrations since', value: business.establishedYear }]
      : []),
    {
      label: isHindi ? 'पूछताछ' : 'Enquiries',
      value: contact.displayPhone || (isHindi ? 'वेन्यू टीम को कॉल करें' : 'Call the venue team'),
    },
  ];

  return (
    <div className='bg-[var(--dp-ivory)]'>
      <PhotoHero
        media={heroImage}
        fallbackLabel={isHindi ? 'देव पैलेस बैंक्वेट हॉल, खोराबर' : 'Dev Palace Banquet Hall, Khorabar'}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          { label: isHindi ? 'खोराबर में बैंक्वेट हॉल' : 'Banquet Hall in Khorabar' },
        ]}
        eyebrow={guide.eyebrow}
        title={guide.title}
        description={guide.description}
        maxWidthClass='max-w-4xl'
        metaSlot={
          <p className='text-[13px] text-[#E8C98C]'>
            {displayLandmark} · {isHindi ? 'गोरखपुर' : business.city}
          </p>
        }
      >
        <div className='flex flex-wrap items-center justify-center gap-3.5'>
          <PrimaryButton to='/book-now'>
            {isHindi ? 'समारोह के लिए पूछताछ भेजें' : 'Send an event enquiry'}
          </PrimaryButton>
          <HeroSecondaryButton href={directionsUrl}>
            {isHindi ? 'रास्ता देखें' : 'Get directions'}
          </HeroSecondaryButton>
        </div>
      </PhotoHero>

      <section className='dp-section'>
        <div className='dp-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-start'>
          <div className='lg:col-span-7 space-y-10 min-w-0'>
            <div className='space-y-5 text-[16px] leading-[1.8] text-[var(--dp-text-secondary)]'>
              {guide.intro.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {guide.sections.map((section) => (
              <div key={section.heading} className='space-y-4'>
                <h2 className='font-display text-[clamp(1.7rem,2.6vw,2.25rem)] font-semibold leading-[1.18] text-[var(--dp-text)]'>
                  {section.heading}
                </h2>
                <div className='space-y-3.5 text-[15.5px] leading-[1.8] text-[var(--dp-text-secondary)]'>
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
                {section.bullets && section.bullets.length > 0 ? (
                  <ul className='grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1'>
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className='flex items-start gap-2.5 p-3.5 rounded-[12px] bg-[var(--dp-white)] border border-[var(--dp-border)] text-[13.5px] leading-[1.6] text-[var(--dp-text-secondary)]'
                      >
                        <span aria-hidden='true' className='mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--dp-gold)]' />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>

          <aside className='lg:col-span-5 space-y-5 lg:sticky lg:top-24'>
            <div className='p-6 sm:p-7 rounded-[16px] bg-[var(--dp-white)] border border-[var(--dp-border)] shadow-[var(--dp-shadow-sm)]'>
              <h2 className='font-display text-[1.45rem] font-semibold text-[var(--dp-text)]'>
                {isHindi ? 'एक नज़र में वेन्यू' : 'Venue at a glance'}
              </h2>
              <dl className='mt-5 space-y-4'>
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className='text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--dp-text-muted)]'>
                      {fact.label}
                    </dt>
                    <dd className='mt-1 text-[14px] leading-[1.65] text-[var(--dp-text)]'>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <p className='mt-5 pt-5 border-t border-[var(--dp-border)] text-[13px] leading-[1.65] text-[var(--dp-text-secondary)]'>
                {addressLine}
              </p>
              <div className='mt-4 flex flex-wrap gap-3'>
                <a
                  href={directionsUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full text-[13.5px] font-semibold bg-[var(--dp-berry-dark)] text-[var(--dp-white)] hover:bg-[var(--dp-berry-deep)] transition-colors'
                >
                  {isHindi ? 'गूगल मैप्स पर खोलें' : 'Open in Google Maps'}
                </a>
                {contact.showCallButton && contact.callablePhone ? (
                  <a
                    href={`tel:${contact.callablePhone}`}
                    onClick={onCallClick}
                    className='inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full text-[13.5px] font-semibold border border-[var(--dp-border)] text-[var(--dp-berry-dark)] hover:border-[var(--dp-gold)] transition-colors'
                  >
                    {isHindi ? 'कॉल करें' : 'Call'} {contact.displayPhone}
                  </a>
                ) : null}
              </div>
            </div>

            <div className='p-6 sm:p-7 rounded-[16px] bg-[var(--dp-surface-soft)] border border-[var(--dp-border)]'>
              <h2 className='font-display text-[1.45rem] font-semibold text-[var(--dp-text)]'>
                {isHindi ? 'वेन्यू को और जानें' : 'Explore the venue'}
              </h2>
              <ul className='mt-4 space-y-3 text-[14px] leading-[1.65] text-[var(--dp-text-secondary)]'>
                <li>
                  <AppLink to='/banquet-spaces' className='font-semibold text-[var(--dp-berry-dark)] underline-offset-4 hover:underline'>
                    {isHindi ? 'एसी हॉल और खुले लॉन की तुलना करें' : 'Compare the AC hall and open-air lawn'}
                  </AppLink>
                  {' '}{isHindi ? '— देखें कौन-सा रूप आपके समारोह के लिए सही है।' : '— see which format suits your function.'}
                </li>
                <li>
                  <AppLink to='/wedding-venue-in-gorakhpur' className='font-semibold text-[var(--dp-berry-dark)] underline-offset-4 hover:underline'>
                    {isHindi ? 'विवाह वेन्यू की योजना' : 'Wedding venue planning'}
                  </AppLink>
                  {' '}{isHindi ? '— रस्म, रिसेप्शन और मेहमानों का प्रवाह।' : '— ceremony, reception and guest flow.'}
                </li>
                <li>
                  <AppLink to='/haldi-ceremony-in-gorakhpur' className='font-semibold text-[var(--dp-berry-dark)] underline-offset-4 hover:underline'>
                    {isHindi ? 'हल्दी समारोह की जानकारी' : 'Haldi ceremony guidance'}
                  </AppLink>
                  {' '}{isHindi ? '— दिन की रस्में और मौसम की तैयारी।' : '— daytime rituals and weather planning.'}
                </li>
                <li>
                  <AppLink to='/contact' className='font-semibold text-[var(--dp-berry-dark)] underline-offset-4 hover:underline'>
                    {isHindi ? 'संपर्क और रास्ता' : 'Contact and directions'}
                  </AppLink>
                  {' '}{isHindi ? '— फ़ोन नंबर और लैंडमार्क की जानकारी।' : '— phone number and landmark details.'}
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className='dp-section-compact bg-[var(--dp-white)] border-y border-[var(--dp-border)]'>
        <div className='dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start'>
          <div className='lg:col-span-5'>
            <SectionHeading
              eyebrow={isHindi ? 'स्थानीय सवाल' : 'LOCAL FAQS'}
              title={isHindi ? 'परिवार अक्सर क्या पूछते हैं' : 'Questions families ask about this Khorabar venue'}
              description={
                isHindi
                  ? 'पता, विज़िट की प्रक्रिया और तारीख तय करने से पहले क्या पुष्ट होता है — साफ़ जवाब।'
                  : 'Clear answers about the location, visit process and what is confirmed before a date is discussed.'
              }
            />
          </div>
          <div className='lg:col-span-7 divide-y divide-[var(--dp-border)] border-y border-[var(--dp-border)]'>
            {faqs.map((faq) => (
              <details key={faq.question} className='group py-1'>
                <summary className='flex cursor-pointer list-none items-start justify-between gap-5 py-5 text-left [&::-webkit-details-marker]:hidden'>
                  <h3 className='text-[15px] font-semibold leading-[1.5] text-[var(--dp-text)]'>
                    {faq.question}
                  </h3>
                  <span
                    aria-hidden='true'
                    className='mt-0.5 shrink-0 text-[20px] leading-none text-[var(--dp-gold-text)] transition-transform duration-200 group-open:rotate-45'
                  >
                    +
                  </span>
                </summary>
                <p className='pb-5 pr-8 text-[14px] leading-[1.75] text-[var(--dp-text-secondary)]'>
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className='dp-section-compact bg-[var(--dp-ivory)]'>
        <div className='dp-container'>
          <div className='p-7 sm:p-9 rounded-[16px] bg-[var(--dp-espresso)] text-[var(--dp-cream)] flex flex-col md:flex-row md:items-center justify-between gap-6'>
            <div className='max-w-2xl'>
              <h2 className='font-display text-[clamp(1.55rem,2.4vw,2rem)] font-semibold leading-[1.2]'>
                {isHindi ? 'गोरखपुर के बाहर से आ रहे हैं?' : 'Visiting from elsewhere in Gorakhpur?'}
              </h2>
              <p className='mt-2 text-[14px] leading-[1.7] text-[var(--dp-cream)]/75'>
                {isHindi
                  ? 'यात्रा से पहले अपनी पसंदीदा तारीख और समारोह का प्रकार बता दें। वेन्यू टीम उपलब्धता की पुष्टि करके रामपुर तिराहा, खोराबर में वॉकथ्रू का समय तय करेगी।'
                  : 'Share your preferred date and function type before travelling. The venue team will confirm availability and arrange a walkthrough at Rampur Tiraha, Khorabar.'}
              </p>
            </div>
            <div className='flex flex-wrap gap-3 shrink-0'>
              <PrimaryButton to='/book-now'>{isHindi ? 'पूछताछ भेजें' : 'Send an enquiry'}</PrimaryButton>
              <AppLink
                to='/contact'
                className='inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-full text-[14px] font-semibold border border-white/25 text-[var(--dp-cream)] hover:border-[var(--dp-gold)] transition-colors'
              >
                {isHindi ? 'संपर्क विवरण' : 'Contact details'}
              </AppLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
