'use client';

import React from 'react';
import { ArrowRight, Building2, CalendarCheck2, Navigation, Phone, ShieldCheck } from 'lucide-react';
import { BrandImage, HeroSecondaryButton, PhotoHero, PrimaryButton, SecondaryButton, SectionHeading, getVenueDirectionsUrl } from '../ui/BrandUi';
import { ScrollSectionReveal } from '../ui/MotionPrimitives';
import { AppLink } from '../../../lib/app-nav';
import { useLanguage } from '../../../lib/i18n';
import { useRouter } from '../../../lib/app-nav';
import { normalizePageSlug, trackContactCta } from '../../../lib/whatsapp';
import { getVenueLandmark } from '../../../lib/site-copy';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function AboutPage({ data }: { data: PublicSiteBootstrap }) {
  const { business, contact, pages, media } = data;
  const { language } = useLanguage();
  const { pathname } = useRouter();
  const pageSlug = normalizePageSlug(pathname);
  const onCallClick = () => trackContactCta('call', language, pageSlug);
  const isHindi = language === 'hi';
  const orderedMedia = [...media].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.uploadedAt.localeCompare(b.uploadedAt),
  );
  const heroImg =
    orderedMedia.find((m) => m.id === pages.images.aboutHeroImageId) ||
    orderedMedia.find((m) => m.featured) ||
    orderedMedia[0];
  const secondaryImg =
    orderedMedia.find((m) => m.id === pages.images.aboutSecondaryImageId) ||
    orderedMedia.find((m) => m.id !== heroImg?.id) ||
    heroImg;
  const showcaseMedia = orderedMedia.filter((m) => m.published).slice(0, 3);
  const pillars = isHindi
    ? [
        {
          icon: ShieldCheck,
          title: '2005 से पारिवारिक विश्वास',
          body: 'लगभग दो दशकों से खोराबर और गोरखपुर के परिवार अपने विवाह, रिसेप्शन और पारिवारिक उत्सव देव पैलेस में मना रहे हैं।',
        },
        {
          icon: Building2,
          title: 'एसी हॉल और खुला लॉन',
          body: 'एक ही पते पर वातानुकूलित इनडोर हॉल और खुला सेलिब्रेशन लॉन, ताकि हर रस्म के अनुसार माहौल बदला जा सके।',
        },
        {
          icon: CalendarCheck2,
          title: 'सीधी और स्पष्ट बातचीत',
          body: 'तारीख की उपलब्धता, बैठक व्यवस्था और शर्तें बिना किसी दबाव के सीधे प्रबंधन टीम के साथ तय होती हैं।',
        },
      ]
    : [
        {
          icon: ShieldCheck,
          title: 'Serving Families Since 2005',
          body: 'Nearly two decades of hosting weddings, receptions, and family milestones for Khorabar and Gorakhpur households.',
        },
        {
          icon: Building2,
          title: 'AC Hall & Open Lawn Together',
          body: 'Both an air-conditioned indoor hall and an open-air celebration lawn at one Rampur Tiraha address.',
        },
        {
          icon: CalendarCheck2,
          title: 'Direct Owner Consultation',
          body: 'Date availability, seating layouts, and arrangements are confirmed directly with management after a walkthrough.',
        },
      ];
  const directionsUrl = getVenueDirectionsUrl(business);
  const story = isHindi
    ? [
        'देव पैलेस की शुरुआत 2005 में खोराबर, गोरखपुर में एक साफ़ सोच के साथ हुई — शादी और पारिवारिक समारोह के लिए ऐसी जगह, जहाँ परिवार को हर बार किसी नई व्यवस्था से न गुज़रना पड़े। संस्कृति पब्लिक स्कूल और इंजीनियरिंग कॉलेज के पास, रामपुर तिराहा पर स्थित यह वेन्यू आज भी बाहर से आने वाले रिश्तेदारों के लिए एक जाना-पहचाना पता है।',
        'मालिक आलोक सिंह के नेतृत्व में यहाँ की सबसे बड़ी आदत सीधी बातचीत है। परिवार पहले वेन्यू आकर देखता है, वातानुकूलित हॉल और खुले लॉन का फ़र्क़ खुद समझता है, और फिर अपनी तारीख के बारे में टीम से बात करता है। कोई छिपी शर्त नहीं, कोई जल्दबाज़ी नहीं।',
        'यहाँ सिर्फ़ शादी या रिसेप्शन ही नहीं, हल्दी की सुबह, मेहंदी की दोपहर, संगीत की शाम और बच्चों के जन्मदिन भी मनाए जाते हैं। हर समारोह की अपनी गति होती है — और वेन्यू को उसी गति में चलना चाहिए।',
      ]
    : pages.about.storyParagraphs;

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={heroImg}
        fallbackLabel={isHindi ? 'देव पैलेस वेन्यू' : 'Dev Palace Venue'}
        breadcrumbs={[{ label: isHindi ? 'होम' : 'Home', to: '/' }, { label: isHindi ? 'देव पैलेस के बारे में' : 'About Dev Palace' }]}
        eyebrow={
          isHindi
            ? `हमारा वेन्यू${
                business.showEstablishedYear && business.establishedYear
                  ? ` · ${business.establishedYear} से`
                  : ''
              }`
            : business.showEstablishedYear && business.establishedYear
              ? `OUR VENUE · SINCE ${business.establishedYear}`
              : 'OUR VENUE'
        }
        title={isHindi ? 'गोरखपुर के उत्सवों के लिए एक गरिमापूर्ण ठहराव।' : pages.about.headline}
        description={
          isHindi
            ? '2005 से खोराबर और गोरखपुर के परिवारों की मेज़बानी — रामपुर तिराहा पर एक वेन्यू, जहाँ शादी की हर रस्म को उसका अपना समय और जगह मिलती है।'
            : pages.about.lead
        }
        metaSlot={
          business.ownerName ? (
            <p className="text-[13px] text-[#E8C98C]">
              {isHindi ? 'वेन्यू प्रबंधन:' : 'Venue Management:'}{' '}
              <strong className="text-[#FFFDF9]">{business.ownerName}</strong>
              {business.showEstablishedYear && business.establishedYear ? (
                <>
                  {' '}
                  {isHindi
                    ? `· ${business.establishedYear} से खोराबर और गोरखपुर`
                    : `· Serving Khorabar & ${business.city} since ${business.establishedYear}`}
                </>
              ) : null}
            </p>
          ) : null
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <PrimaryButton to="/book-now">
            {isHindi ? 'इवेंट के लिए पूछताछ करें' : 'Send an Event Enquiry'}
          </PrimaryButton>
          <HeroSecondaryButton to="/banquet-spaces">
            {isHindi ? 'बैंक्वेट स्पेस देखें' : 'Explore Banquet Spaces'}
          </HeroSecondaryButton>
        </div>
      </PhotoHero>

      <section className="dp-section">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <ScrollSectionReveal className="lg:col-span-7 space-y-6 text-[16px] leading-[1.8] text-[var(--dp-text-secondary)]">
            {story.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
            {pages.about.hospitalityNote ? (
              <div className="p-6 rounded-[14px] bg-[var(--dp-white)] border border-[var(--dp-border)] text-[15px] leading-[1.75] text-[var(--dp-text)]">
                {isHindi
                  ? 'देव पैलेस एक बैंक्वेट और सेलिब्रेशन वेन्यू है। समारोह की हर बात, तारीख की उपलब्धता और शर्तें मालिक द्वारा व्यक्तिगत रूप से स्पष्ट की जाती हैं — वेबसाइट पर दी गई जानकारी केवल मार्गदर्शन के लिए है।'
                  : pages.about.hospitalityNote}
              </div>
            ) : null}
            <div className="pt-2 flex flex-wrap gap-4">
              <PrimaryButton to="/book-now">
                {isHindi ? 'अपनी तारीख के बारे में पूछें' : 'Send an Event Enquiry'}
              </PrimaryButton>
              <SecondaryButton to="/banquet-spaces">
                {isHindi ? 'स्पेस देखें' : 'Explore Banquet Spaces'}
              </SecondaryButton>
            </div>
          </ScrollSectionReveal>

          <ScrollSectionReveal delay={0.08} className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-[16px] overflow-hidden border border-[var(--dp-border)] shadow-[var(--dp-shadow-sm)]">
              <BrandImage media={secondaryImg} fallbackLabel={isHindi ? 'देव पैलेस परिसर' : 'Dev Palace Grounds'} showSampleTag />
            </div>
            <div className="mt-5 p-5 rounded-[14px] bg-[var(--dp-white)] border border-[var(--dp-border)] space-y-3 text-[14px] text-[var(--dp-text-secondary)]">
              <p className="font-semibold text-[var(--dp-text)]">
                {isHindi ? 'खोराबर में हमारा पता' : 'Khorabar Location Reference'}
              </p>
              <p>
                {business.addressVerified && business.streetAddress
                  ? `${business.streetAddress}${business.pinCode ? ` - ${business.pinCode}` : ''}, ${isHindi ? 'गोरखपुर' : business.city}`
                  : getVenueLandmark(language, business.landmark || 'Rampur Tiraha, Khorabar')}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold border border-[var(--dp-border)] bg-[var(--dp-ivory)] text-[var(--dp-berry-dark)] hover:border-[var(--dp-gold)] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isHindi ? 'रास्ता देखें' : 'Open Khorabar Directions'}</span>
                </a>
                {contact.showCallButton && contact.callablePhone ? (
                  <a
                    href={`tel:${contact.callablePhone}`}
                    onClick={onCallClick}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold border border-[var(--dp-gold)]/55 bg-[var(--dp-champagne-soft)] text-[var(--dp-berry-dark)] hover:bg-[var(--dp-cream)] transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isHindi ? 'कॉल करें' : 'Call'} {contact.displayPhone}</span>
                  </a>
                ) : null}
              </div>
            </div>
          </ScrollSectionReveal>
        </div>

        <div className="dp-container mt-14 pt-12 border-t border-[var(--dp-border)]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="rounded-[18px] border border-[var(--dp-border)] bg-[var(--dp-white)] p-6 sm:p-7 shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] hover:border-[var(--dp-gold)]/70 transition-all duration-200"
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--dp-champagne-soft)] border border-[var(--dp-gold)]/45 text-[var(--dp-berry-dark)]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-[22px] font-semibold leading-[1.25] text-[var(--dp-text)]">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-[14.5px] leading-[1.7] text-[var(--dp-text-secondary)]">
                    {pillar.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {showcaseMedia.length > 0 ? (
          <div className="dp-container mt-14 pt-12 border-t border-[var(--dp-border)]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <SectionHeading
                eyebrow={isHindi ? 'परिसर की झलक' : 'VENUE GLIMPSE'}
                title={
                  isHindi
                    ? 'हॉल, लॉन और उत्सव की सजावट एक साथ।'
                    : 'Inside the hall, lawn, and celebration settings.'
                }
              />
              <AppLink
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline underline-offset-4 shrink-0"
              >
                <span>{isHindi ? 'पूरी फ़ोटो गैलरी देखें' : 'View full gallery'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </AppLink>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {showcaseMedia.map((item) => (
                <AppLink
                  key={item.id}
                  to="/gallery"
                  className="group overflow-hidden rounded-[16px] border border-[var(--dp-border)] bg-[var(--dp-white)] shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] transition-all duration-200"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <BrandImage
                      media={item}
                      fallbackLabel={business.brandName}
                      showSampleTag
                      className="transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                  </div>
                </AppLink>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
