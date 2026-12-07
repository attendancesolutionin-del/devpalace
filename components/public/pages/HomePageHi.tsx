'use client';

import React, { useState } from 'react';
import { ArrowRight, Building2, Car, Check, ChevronDown, Flower2, MapPin, Navigation, Phone, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import {
  BrandImage,
  HeroSecondaryButton,
  PhotoHero,
  PrimaryButton,
  SectionHeading,
  getVenueDirectionsUrl,
} from '../ui/BrandUi';
import { HairlineRuleDraw, ScrollSectionReveal, StaggerCard, StaggerGrid } from '../ui/MotionPrimitives';
import { AppLink, useRouter } from '../../../lib/app-nav';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  normalizePageSlug,
  resolveWhatsAppNumber,
  trackContactCta,
} from '../../../lib/whatsapp';
import { contactCtaPageLabel } from '../../../lib/contact-analytics-copy';
import { EVENT_THEMES } from '../../../config/eventThemes';
import { getEventPath } from '../../../lib/events';
import { resolveEventStory } from '../../../lib/event-page-content';
import { HOME_FAQS_HI } from '../../../lib/seo-hi';
import { VENUE_LANDMARK_HI } from '../../../lib/site-copy';
import type { EventThemeKey, PublicSiteBootstrap } from '../../../lib/shared/schemas';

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
  wedding: 'शाम की बारात, जयमाला और देर रात तक फेरे',
  engagement: 'दोपहर या शाम का पारिवारिक मिलन',
  haldi: 'गेंदे की सुबह की रस्म',
  mehndi: 'दोपहर में आँगन की मेहंदी बैठक',
  sangeet: 'शाम के मंच प्रदर्शन और संगीत की गाला',
  birthday: 'दोपहर का भोजन या शाम का डिनर',
  anniversary: 'शाम का पारिवारिक स्वागत समारोह',
  reception: 'भव्य शाम का स्वागत भोज',
  'baby-shower': 'शांत दोपहर का पारिवारिक मिलन',
  corporate: 'पूरे दिन का सेमिनार या औपचारिक डिनर',
  party: 'शाम का डिनर, किटी पार्टी या मिलन',
};

const SPACE_COPY: Record<
  string,
  { name: string; description: string; badge: string; features: string[] }
> = {
  'space-ac-hall': {
    name: 'वातानुकूलित बैंक्वेट हॉल',
    badge: 'इनडोर · वातानुकूलित',
    description:
      'गर्मी की दोपहर हो या सर्दी की शाम — हॉल का तापमान नियंत्रित रहता है, इसलिए बड़ों को बार-बार बाहर जाना नहीं पड़ता। रिसेप्शन, मंडप और पारिवारिक भोज के लिए स्थिर, बंद जगह।',
    features: [
      'हर मौसम के अनुकूल नियंत्रित तापमान',
      'स्टेज, जयमाला और गोल मेज़ों की सहज बैठक',
      'बड़ों और बच्चों के लिए शांत व सुरक्षित इनडोर माहौल',
    ],
  },
  'space-open-air': {
    name: 'खुला सेलिब्रेशन लॉन',
    badge: 'खुला आसमान · लॉन',
    description:
      'खुले आसमान के नीचे बारात का स्वागत, फेरे, संगीत और बाहर बैठकर खाना। लॉन में दिन और शाम, दोनों के उत्सव सहज लगते हैं — बस मौसम का हिसाब पहले रख लें।',
    features: [
      'बारात स्वागत, जयमाला और खुले भोज के लिए विस्तृत जगह',
      'हल्दी व मेहंदी के लिए दिन की प्राकृतिक रोशनी',
      'शाम के संगीत और रोशनी की सजावट के लिए खुला परिसर',
    ],
  },
};

const PILLARS = [
  {
    icon: Building2,
    title: 'एक परिसर, दो बिल्कुल अलग माहौल',
    body: 'एसी हॉल की शांति और लॉन की खुली हवा — दोनों एक ही पते पर, ताकि समारोह बदलने के लिए मेहमानों को शहर पार न करना पड़े।',
  },
  {
    icon: Flower2,
    title: 'हर रस्म की अपनी जगह',
    body: 'हल्दी के लिए दिन की रोशनी, मेहंदी के लिए छायादार बैठक, संगीत के लिए मंच और फेरों के लिए शांत कमरा — एक ही जगह पर बदलती ज़रूरतें।',
  },
  {
    icon: UtensilsCrossed,
    title: 'खाने पर साफ़ बातचीत',
    body: 'शुद्ध शाकाहारी और मल्टी-क्यूज़ीन विकल्पों पर सीधे टीम से बात करें। मेन्यू और सर्विस का अंतिम स्वरूप आपके समारोह और मेहमानों के अनुसार तय होता है।',
  },
  {
    icon: ShieldCheck,
    title: '2005 से एक ही परिवार की मेज़बानी',
    body: 'दो दशकों से खोराबर और गोरखपुर के परिवार यहाँ अपने उत्सव मना रहे हैं। तारीख, जगह और सेटअप की पुष्टि सीधे प्रबंधन से होती है।',
  },
] as const;

const JOURNEY = [
  {
    step: '01',
    title: 'पहला संदेश',
    body: 'तारीख, अनुमानित मेहमान और समारोह का प्रकार बताएँ — फ़ॉर्म भरें या 099-368-93530 पर कॉल करें।',
  },
  {
    step: '02',
    title: 'आकर देखें',
    body: 'खोराबर, रामपुर तिराहा में हॉल और लॉन को चलकर देखें। कौन-सी जगह आपके समारोह में सहज लगेगी, यह मौके पर समझना आसान होता है।',
  },
  {
    step: '03',
    title: 'सेटअप तय करें',
    body: 'बैठक की दिशा, स्टेज या मंडप की जगह, रोशनी और खाने के विकल्पों पर टीम के साथ मिलकर फैसला लें।',
  },
  {
    step: '04',
    title: 'निश्चिंत होकर मनाएँ',
    body: 'फेरे से विदाई तक, दिन का क्रम पहले से तय रहता है। परिवार को बस मेहमानों के साथ रहना है।',
  },
] as const;

export function HomePageHi({ data }: { data: PublicSiteBootstrap }) {
  const { business, contact, pages, spaces, events, media } = data;
  const [openFaqId, setOpenFaqId] = useState<string | null>(HOME_FAQS_HI[0]?.id ?? null);
  const mediaById = new Map(media.map((m) => [m.id, m]));
  const heroMedia = mediaById.get(pages.home.heroImageId) || media[0];
  const directionsUrl = getVenueDirectionsUrl(business);
  const callHref =
    contact.showCallButton && contact.callablePhone ? `tel:${contact.callablePhone}` : null;
  const { pathname } = useRouter();
  const pageSlug = normalizePageSlug(pathname);
  const whatsappHref =
    contact.showWhatsappButton && resolveWhatsAppNumber(contact)
      ? buildWhatsAppUrl(
          resolveWhatsAppNumber(contact),
          buildGeneralWhatsAppMessage(business.brandName, 'hi', {
            pageSlug,
            pageLabel: contactCtaPageLabel(pageSlug, 'hi'),
          }),
        )
      : null;
  const onCallClick = () => trackContactCta('call', 'hi', pageSlug);
  const onWhatsappClick = () => trackContactCta('whatsapp', 'hi', pageSlug);
  const featuredSpaces = spaces.slice(0, 2);
  const featuredEvents = events.slice(0, 6);
  const addressLine =
    business.addressVerified && business.streetAddress
      ? `${business.streetAddress}${business.pinCode ? ` - ${business.pinCode}` : ''}, ${business.city}, ${business.state}`
      : VENUE_LANDMARK_HI;

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={heroMedia}
        fallbackLabel="देव पैलेस बैंक्वेट हॉल, गोरखपुर"
        breadcrumbs={[{ label: 'होम' }]}
        eyebrow={`खोराबर, गोरखपुर का बैंक्वेट हॉल${
          business.showEstablishedYear && business.establishedYear
            ? ` · ${business.establishedYear} से`
            : ''
        }`}
        title="गोरखपुर में बैंक्वेट हॉल, जहाँ उत्सव परिवार जैसा लगता है।"
        description="विवाह, मैरिज सीरेमनी, हल्दी, मेहंदी, संगीत और जन्मदिन — खोराबर, रामपुर तिराहा में एसी बैंक्वेट हॉल और खुला लॉन, जहाँ रस्में बदलती हैं पर अपनापन वही रहता है।"
        metaSlot={
          <p className="text-[13px] text-[#E8C98C]">
            {VENUE_LANDMARK_HI} · गोरखपुर
          </p>
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <PrimaryButton to="/book-now">
            <span>तारीख की उपलब्धता जानें</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </PrimaryButton>
          <HeroSecondaryButton to="/banquet-spaces">स्पेस देखें</HeroSecondaryButton>
          {callHref ? (
            <HeroSecondaryButton href={callHref} onClick={onCallClick}>
              <Phone className="w-4 h-4 text-[#E8C98C]" aria-hidden="true" />
              <span>{contact.displayPhone}</span>
            </HeroSecondaryButton>
          ) : null}
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[13px] text-[#F3EAE4]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#F3D799]" aria-hidden="true" />
            <span>{addressLine}</span>
          </span>
          <span aria-hidden="true" className="text-[#E8C98C]/80">·</span>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#F3D799] font-semibold hover:underline underline-offset-4"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>रास्ता देखें</span>
          </a>
        </div>
      </PhotoHero>

      <section className="border-b border-[var(--dp-border)] bg-[var(--dp-white)]">
        <div className="dp-container grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--dp-border)]">
          {[
            { title: '2005 से मेज़बानी', body: 'खोराबर और गोरखपुर के परिवारों के साथ' },
            { title: 'एसी हॉल + खुला लॉन', body: 'एक ही परिसर में दो अलग माहौल' },
            { title: 'सीधे प्रबंधन से बात', body: 'तारीख और सेटअप की पुष्टि व्यक्तिगत रूप से' },
          ].map((item) => (
            <div key={item.title} className="px-5 py-6 sm:px-8">
              <p className="font-display text-[19px] font-semibold text-[var(--dp-berry-dark)]">{item.title}</p>
              <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[var(--dp-text-secondary)]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="dp-section bg-[var(--dp-white)]">
        <div className="dp-container">
          <ScrollSectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="देव पैलेस से परिचय" title="गोरखपुर में बैंक्वेट हॉल और मैरिज हॉल, आपके परिवार की योजना के हिसाब से" />
              <HairlineRuleDraw className="mt-6 h-px w-16 bg-[var(--dp-gold)]" delay={0.15} />
            </div>
            <div className="lg:col-span-7 space-y-5 text-[16px] leading-[1.8] text-[var(--dp-text-secondary)]">
              <p>
                हल्दी की सुबह में हँसी ज़्यादा होती है, मेहंदी की दोपहर में बातें, संगीत की शाम में शोर, और फेरों की रात में एक अजीब-सी शांति। एक ही तरह का कमरा हर रस्म के लिए ठीक नहीं लगता।
              </p>
              <p>
                देव पैलेस में आपको एक बंद, वातानुकूलित हॉल और एक खुला लॉन मिलता है — दोनों एक ही पते पर। इससे सबसे बड़ा फ़ायदा यह है कि बाहर से आए रिश्तेदारों को हर दिन नई जगह नहीं ढूँढनी पड़ती।
              </p>
              <p className="text-[14px] text-[var(--dp-text-muted)]">
                वेन्यू की उपलब्धता, उपयुक्तता और बुकिंग की पुष्टि आपकी ज़रूरतें समझने के बाद सीधे प्रबंधन टीम से होती है। वेबसाइट के फ़ॉर्म से केवल पूछताछ शुरू होती है।
              </p>
              <div className="pt-1">
                <AppLink to="/about" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline underline-offset-4">
                  वेन्यू की कहानी पढ़ें
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </AppLink>
              </div>
            </div>
          </ScrollSectionReveal>
        </div>
      </section>

      <section className="dp-section bg-[var(--dp-surface-soft)] border-y border-[var(--dp-border)]">
        <div className="dp-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <SectionHeading eyebrow="हमारे स्पेस" title="माहौल चुनें, फिर बाकी बातें करें।" />
            <AppLink to="/banquet-spaces" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--dp-berry-dark)] hover:underline underline-offset-4">
              दोनों स्पेस देखें
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredSpaces.map((space, index) => {
              const img = mediaById.get(space.imageId);
              const translated = SPACE_COPY[space.id];
              const displayName = translated?.name || space.name;
              const features = translated?.features || space.features.slice(0, 3);
              return (
                <StaggerCard key={space.id}>
                  <article className="group h-full flex flex-col overflow-hidden rounded-[20px] border border-[var(--dp-border)] bg-[var(--dp-white)] shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] hover:border-[var(--dp-gold)]/70 hover:-translate-y-0.5 transition-all duration-200">
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <AppLink to={`/banquet-spaces/${space.slug}`} className="block w-full h-full">
                        <BrandImage
                          media={img}
                          fallbackLabel={displayName}
                          showSampleTag
                          className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </AppLink>
                      <div className="absolute bottom-0 left-0 z-10 rounded-tr-[20px] bg-[var(--dp-white)] px-6 pt-3.5 pb-1.5 max-w-[88%]">
                        <h3 className="font-display text-[24px] sm:text-[26px] font-semibold leading-[1.15] text-[var(--dp-berry-dark)]">
                          <AppLink to={`/banquet-spaces/${space.slug}`} className="hover:underline underline-offset-4">
                            {displayName}
                          </AppLink>
                        </h3>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-3 sm:px-8 sm:pb-8 flex-1 flex flex-col">
                      <div className="text-[12px] font-medium text-[var(--dp-text-muted)] flex flex-wrap items-center gap-2 mb-3">
                        <span>{translated?.badge || (index === 0 ? 'इनडोर · वातानुकूलित' : 'खुला आसमान · लॉन')}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {space.verificationStatus === 'confirmed' ? 'वेन्यू द्वारा पुष्ट' : 'क्षमता पूछताछ पर'}
                        </span>
                      </div>
                      <p className="text-[15px] leading-[1.75] text-[var(--dp-text-secondary)]">
                        {translated?.description || space.description}
                      </p>
                      <ul className="mt-5 space-y-2 text-[14px] text-[var(--dp-text-secondary)]">
                        {features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check className="w-4 h-4 text-[var(--dp-berry)] shrink-0 mt-1" aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto pt-6 mt-6 border-t border-[var(--dp-border)] flex flex-wrap items-center justify-between gap-4">
                        <AppLink
                          to={`/banquet-spaces/${space.slug}`}
                          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline underline-offset-4"
                        >
                          <span>स्पेस विस्तार में देखें</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </AppLink>
                        <AppLink
                          to={`/book-now?space=${encodeURIComponent(space.name)}`}
                          className="text-[13.5px] font-medium text-[var(--dp-text-secondary)] hover:text-[var(--dp-berry-dark)] transition-colors"
                        >
                          तारीख पूछें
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

      <section className="dp-section bg-[var(--dp-white)]">
        <div className="dp-container">
          <div className="max-w-3xl">
            <SectionHeading eyebrow="कौन-सा उत्सव" title="आपका समारोह, उसका अपना माहौल।" description="हर रस्म के लिए अलग समय, बैठक और रोशनी — नीचे से अपना उत्सव चुनें।" />
          </div>
          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredEvents.map((ev) => {
              const theme = EVENT_THEMES[ev.themeKey];
              const story = resolveEventStory(ev.themeKey, 'hi');
              const img = mediaById.get(ev.imageId);
              return (
                <AppLink key={ev.id} to={getEventPath(ev)} className="group flex flex-col overflow-hidden rounded-[18px] border border-[var(--dp-border)] bg-[var(--dp-ivory)] shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] hover:border-[var(--dp-gold)]/70 hover:-translate-y-0.5 transition-all duration-200">
                  <span className="relative block aspect-[4/3] overflow-hidden">
                    <BrandImage media={img} fallbackLabel={EVENT_LABELS_HI[ev.themeKey]} showSampleTag className="transition-transform duration-700 group-hover:scale-[1.05]" />
                    <span
                      className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] backdrop-blur-sm"
                      style={{ backgroundColor: 'rgba(18, 8, 14, 0.65)', color: '#FFFDF9' }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: theme.accentHex }}
                        aria-hidden="true"
                      />
                      {EVENT_LABELS_HI[ev.themeKey]}
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-5 sm:p-6">
                    <span className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.08em] text-[var(--dp-text-muted)]">
                      <span>{TIME_WINDOW_HI[ev.themeKey] || theme.defaultTimeWindow}</span>
                      <ArrowRight className="w-4 h-4 text-[var(--dp-berry-dark)] transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                    <span className="mt-2 font-display text-[22px] font-semibold leading-[1.25] text-[var(--dp-text)] group-hover:text-[var(--dp-berry-dark)] transition-colors">
                      {story?.heroTitle || EVENT_LABELS_HI[ev.themeKey]}
                    </span>
                    <span className="mt-2 text-[13.5px] leading-[1.7] text-[var(--dp-text-secondary)]">
                      {story?.heroDescription || ev.summary}
                    </span>
                    <span className="mt-auto pt-4 mt-4 border-t border-[var(--dp-border)] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--dp-berry-dark)]">
                      समारोह की जानकारी देखें
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </span>
                </AppLink>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dp-section bg-[var(--dp-espresso)] text-[var(--dp-cream)]">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8C98C] mb-3">क्यों देव पैलेस</p>
            <h2 className="font-display text-[clamp(2rem,3.2vw,2.9rem)] font-semibold leading-[1.1]">
              बड़े दिन की मेज़बानी, छोटी-छोटी बातों में।
            </h2>
            <p className="mt-4 text-[15px] leading-[1.75] text-[var(--dp-cream)]/70">
              अच्छा वेन्यू सिर्फ़ बड़ा होना नहीं है। उसे वहाँ पहुँचने वाले हर व्यक्ति के लिए आसान होना चाहिए — बच्चों से लेकर दादा-दादी तक।
            </p>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article key={pillar.title} className="border-t border-white/15 pt-5">
                  <Icon className="h-5 w-5 text-[#E8C98C]" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-[21px] font-semibold leading-[1.3]">{pillar.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.7] text-[var(--dp-cream)]/70">{pillar.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dp-section bg-[var(--dp-ivory)]">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="बुकिंग का तरीका" title="पहले संदेश से विदाई तक।" description="कोई जटिल चरण नहीं — बस साफ़ बातचीत, ताकि परिवार जान सके कि आगे क्या होगा।" />
          </div>
          <div className="lg:col-span-7 border-t border-[var(--dp-border)]">
            {JOURNEY.map((step) => (
              <div key={step.step} className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[4rem_1fr] gap-4 sm:gap-6 border-b border-[var(--dp-border)] py-6">
                <span className="font-mono text-[12px] tabular-nums text-[var(--dp-gold-text)] pt-1">{step.step}</span>
                <div>
                  <h3 className="font-display text-[22px] font-semibold text-[var(--dp-text)]">{step.title}</h3>
                  <p className="mt-1.5 max-w-[58ch] text-[14px] leading-[1.7] text-[var(--dp-text-secondary)]">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dp-section bg-[var(--dp-surface-soft)] border-y border-[var(--dp-border)]">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dp-gold-text)] mb-3">एक बार आकर देखें</p>
            <h2 className="font-display text-[clamp(2rem,3.1vw,2.8rem)] font-semibold leading-[1.12] text-[var(--dp-text)]">
              फ़ोटो से ज़्यादा ज़रूरी है, जगह में खड़े होकर देखना।
            </h2>
            <p className="mt-4 text-[15px] leading-[1.75] text-[var(--dp-text-secondary)]">
              तारीख के अनुसार कौन-सा स्पेस उपलब्ध है और आपके मेहमानों के लिए क्या सही रहेगा, यह बातचीत में साफ़ हो जाता है। पहले संदेश में तारीख और अनुमानित मेहमान बता दें।
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <PrimaryButton to="/book-now">पूछताछ भेजें</PrimaryButton>
              <AppLink to="/contact" className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-full border border-[var(--dp-border)] text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:border-[var(--dp-gold)] transition-colors">संपर्क विवरण</AppLink>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="grid grid-cols-5 gap-2.5">
              {media.filter((m) => m.published).slice(0, 5).map((item, index) => (
                <AppLink key={item.id} to="/gallery" className={`${index === 0 ? 'col-span-3 row-span-2' : 'col-span-2'} block overflow-hidden rounded-[12px] border border-[var(--dp-border)]`}>
                  <BrandImage media={item} fallbackLabel={business.brandName} showSampleTag className="h-full w-full object-cover" />
                </AppLink>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="dp-section bg-[var(--dp-white)]">
        <div className="dp-container max-w-4xl">
          <SectionHeading
            eyebrow="अक्सर पूछे जाने वाले सवाल"
            title="बुकिंग, स्थान और व्यवस्था से जुड़े आम सवाल।"
            description="पूछताछ करने से पहले परिवार जो बातें सबसे ज़्यादा पूछते हैं, उनके सीधे उत्तर।"
          />
          <div className="mt-8 divide-y divide-[var(--dp-border)] rounded-[16px] border border-[var(--dp-border)] bg-[var(--dp-ivory)]">
            {HOME_FAQS_HI.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer"
                  >
                    <span className="font-display text-[19px] sm:text-[20px] font-semibold leading-[1.35] text-[var(--dp-text)]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[var(--dp-berry-dark)] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-[14.5px] leading-[1.75] text-[var(--dp-text-secondary)]">
                      {faq.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dp-section-compact bg-[var(--dp-berry-deep)] text-[var(--dp-cream)]">
        <div className="dp-container flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8C98C] mb-2">तारीख पहले, बाकी बाद में</p>
            <h2 className="font-display text-[clamp(1.8rem,2.7vw,2.35rem)] font-semibold leading-[1.18]">
              शुभ तारीख तय है? अभी बात कर लें।
            </h2>
            <p className="mt-2 text-[14px] leading-[1.7] text-[var(--dp-cream)]/70">
              फ़ॉर्म भरने से बुकिंग पक्की नहीं होती। टीम उपलब्धता जाँचकर आपको अलग से बताएगी — बिना किसी दबाव के।
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <PrimaryButton to="/book-now">तारीख के बारे में पूछें</PrimaryButton>
            {callHref ? (
              <a href={callHref} onClick={onCallClick} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full border border-white/25 text-[14px] font-semibold hover:border-[#E8C98C] transition-colors">
                <Phone className="w-4 h-4" aria-hidden="true" />
                {contact.displayPhone}
              </a>
            ) : whatsappHref ? (
              <a href={whatsappHref} onClick={onWhatsappClick} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-full border border-white/25 text-[14px] font-semibold hover:border-[#E8C98C] transition-colors">व्हाट्सऐप</a>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
