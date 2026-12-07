'use client';

import React from 'react';
import { ArrowRight, Clock3, MapPin, Users } from 'lucide-react';
import { BrandImage, HeroSecondaryButton, PhotoHero, PrimaryButton } from '../ui/BrandUi';
import { StaggerCard, StaggerGrid } from '../ui/MotionPrimitives';
import { AppLink } from '../../../lib/app-nav';
import { EVENT_THEMES } from '../../../config/eventThemes';
import { getEventPath } from '../../../lib/events';
import { resolveEventStory } from '../../../lib/event-page-content';
import { useLanguage } from '../../../lib/i18n';
import { getSiteCopy } from '../../../lib/site-copy';
import { PaletteSwatches } from '../events/PaletteSwatches';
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

export function EventsPage({ data }: { data: PublicSiteBootstrap }) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const copy = getSiteCopy(language);
  const mediaById = new Map(data.media.map((m) => [m.id, m]));
  const eventsHeroImg =
    mediaById.get(data.events[0]?.heroImageId || data.events[0]?.imageId || '') ||
    data.media.find((m) => m.category === 'wedding') ||
    data.media[0];

  const pageCopy =
    language === 'hi'
      ? {
          eyebrow: 'देव पैलेस में उत्सव · गोरखपुर',
          title: 'ऐसे उत्सव, जहाँ पूरा परिवार सहज रहे।',
          description:
            'खोराबर, गोरखपुर में शादी, सगाई, हल्दी, मेहंदी, संगीत, जन्मदिन, वर्षगाँठ और पारिवारिक पार्टी के समारोह।',
          primary: 'तारीख की उपलब्धता जानें',
          secondary: 'बैंक्वेट स्पेस देखें',
          guideEyebrow: 'सही वेन्यू चुनने का तरीका',
          guideTitle: 'हर रस्म को एक जैसा कमरा नहीं चाहिए।',
          guideDescription:
            'शादी का हफ़्ता एक समारोह नहीं होता। हल्दी को दिन की रोशनी चाहिए, संगीत को नियंत्रित आवाज़, और फेरों को शांत कमरा। वेन्यू को बस यह आसान बनाना चाहिए।',
          guide: [
            {
              title: 'पहले घंटा तय करें',
              body: 'हल्दी और मेहंदी आमतौर पर दिन में, जबकि संगीत और फेरे शाम या देर रात में सहज लगते हैं। समय तय होने पर सही जगह अपने आप साफ़ हो जाती है।',
            },
            {
              title: 'भीड़ और कैमरा अलग रखें',
              body: 'अगर हर तस्वीर के लिए किसी को हटना पड़े, तो बैठक अभी अधूरी है। स्टेज, खाने और बड़ों की बैठक के बीच साफ़ रास्ता रखें।',
            },
            {
              title: 'पूरा परिवार एक पते पर',
              body: 'बाहर से आए रिश्तेदारों को एक समारोह से दूसरे स्थान तक भेजना थका देता है। एक ही वेन्यू में बदलती जगहें शाम को सहज रखती हैं।',
            },
          ],
          cardsTitle: 'अपना अवसर चुनें।',
          cardsDescription: 'हर समारोह के लिए अलग समय, बैठक और माहौल — जानकारी सीधे वेन्यू टीम से।',
          sequenceEyebrow: 'शादी का हफ़्ता',
          sequenceTitle: 'सुबह के आँगन से देर रात के मंडप तक।',
          sequenceDescription:
            'अगर आप पूरा हफ़्ता एक ही पते पर रखना चाहते हैं, तो रस्मों का क्रम ऐसे बनता है कि परिवार हर दिन खुद को दोहराता न लगे।',
          sequenceCta: 'विवाह वेन्यू देखें',
          cardsCta: 'समारोह देखें',
          enquire: 'पूछताछ',
          meta: 'केवल सत्यापित वेन्यू जानकारी · तारीख की पुष्टि सीधे टीम से',
        }
      : {
          eyebrow: 'CELEBRATIONS AT DEV PALACE · GORAKHPUR',
          title: 'Wedding and event venue spaces in Gorakhpur.',
          description:
            'From marriage ceremonies and midnight Sangeet galas to sunlit Haldi mornings, botanical Mehndi courtyards, sagayi ring ceremonies, milestone birthdays, anniversaries and family parties in Gorakhpur.',
          primary: 'Check Celebration Dates',
          secondary: 'Explore Banquet Spaces',
          guideEyebrow: 'A WORKING GUIDE TO CHOOSING',
          guideTitle: 'Different rituals need different rooms.',
          guideDescription:
            'A wedding week is not one event. Haldi wants daylight, Sangeet wants controlled sound, and pheras need a quieter room. The venue should make that easy rather than force every function into the same layout.',
          guide: [
            {
              title: 'Start with the hour',
              body: 'Haldi and Mehndi usually sit in daylight; Sangeet and pheras need controlled evening light. Once the hour is fixed, the right room becomes much easier to identify.',
            },
            {
              title: 'Separate the crowd from the camera',
              body: 'If someone has to move before every photograph, the seating is not finished. Keep a clear route between the stage, the dining area, and elder seating.',
            },
            {
              title: 'Keep the family on one address',
              body: 'Moving outstation relatives between venues tires everyone. Changing rooms inside one address keeps the week feeling like one celebration instead of a series of commutes.',
            },
          ],
          cardsTitle: 'Choose your occasion.',
          cardsDescription: 'A different hour, seating style, and atmosphere for each function — confirmed directly with the venue team.',
          sequenceEyebrow: 'THE WEDDING WEEK',
          sequenceTitle: 'From a morning courtyard to a late-night mandap.',
          sequenceDescription:
            'If you want the week at one address, the sequence below keeps each day distinct without making the family repeat the same logistics.',
          sequenceCta: 'Explore the wedding venue',
          cardsCta: 'Explore the occasion',
          enquire: 'Enquire',
          meta: 'Verified venue information only · Date availability confirmed directly',
        };

  const eventStory = (themeKey: EventThemeKey) => resolveEventStory(themeKey, language);
  const labelFor = (themeKey: EventThemeKey) =>
    language === 'hi' ? EVENT_LABELS_HI[themeKey] : EVENT_THEMES[themeKey].label;

  const weddingWeek: Array<{ label: string; time: string; body: string; themeKey: EventThemeKey }> =
    language === 'hi'
      ? [
          {
            label: 'हल्दी',
            time: 'सुबह / दोपहर',
            body: 'गेंदा, पीतल और खुले आँगन के साथ शुरुआत। बड़ों के लिए पास का ठंडा हॉल।',
            themeKey: 'haldi',
          },
          {
            label: 'मेहंदी',
            time: 'दोपहर',
            body: 'कलाकारों की स्थिर मेज़, छायादार बैठक और पूरे परिवार के लिए चाय का समय।',
            themeKey: 'mehndi',
          },
          {
            label: 'संगीत',
            time: 'शाम',
            body: 'ऐसा मंच जो पीछे की पंक्ति से भी दिखे, और आख़िरी प्रस्तुति के बाद खुलने वाला भोजन।',
            themeKey: 'sangeet',
          },
          {
            label: 'विवाह',
            time: 'रात',
            body: 'बारात, जयमाला और शांत मंडप — एक ही वेन्यू में बदलती जगहों के साथ।',
            themeKey: 'wedding',
          },
        ]
      : [
          {
            label: 'Haldi',
            time: 'Morning / afternoon',
            body: 'Marigold, brass, and an open courtyard to begin the week — with a cool indoor stop for elders.',
            themeKey: 'haldi',
          },
          {
            label: 'Mehndi',
            time: 'Afternoon',
            body: 'A steady table for the artists, shaded seating, and unhurried chai for the family watching.',
            themeKey: 'mehndi',
          },
          {
            label: 'Sangeet',
            time: 'Evening',
            body: 'A stage the back row can see, controlled indoor sound, and dinner that opens after the last act.',
            themeKey: 'sangeet',
          },
          {
            label: 'Wedding',
            time: 'Night',
            body: 'Baraat, jaimala, and a quiet mandap — with a change of setting inside the same address.',
            themeKey: 'wedding',
          },
        ];

  return (
    <div style={{ backgroundImage: 'var(--event-canvas-grad)' }}>
      <PhotoHero
        media={eventsHeroImg}
        fallbackLabel="Celebrations at Dev Palace"
        breadcrumbs={[{ label: copy.common.home, to: '/' }, { label: copy.common.events }]}
        eyebrow={pageCopy.eyebrow}
        title={pageCopy.title}
        description={pageCopy.description}
      >
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <PrimaryButton to="/book-now">
            <span>{pageCopy.primary}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </PrimaryButton>
          <HeroSecondaryButton to="/banquet-spaces">{pageCopy.secondary}</HeroSecondaryButton>
        </div>
      </PhotoHero>

      {/* The guide does the SEO work through real decision-making content, not stuffed keywords */}
      <section className="dp-section border-b border-[var(--event-border)]">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--event-accent-text)] mb-3">
              {pageCopy.guideEyebrow}
            </p>
            <h2 className="font-display text-[clamp(1.7rem,3.4vw,3rem)] font-semibold leading-[1.12] tracking-[-0.015em] text-[var(--event-text)]">
              {pageCopy.guideTitle}
            </h2>
            <p data-speakable className="mt-4 text-[15.5px] leading-[1.75] text-[var(--event-text-secondary)]">
              {pageCopy.guideDescription}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] font-medium text-[var(--event-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--event-accent-text)]" aria-hidden="true" />
                {language === 'hi' ? 'खोराबर, रामपुर तिराहा' : 'Khorabar, Rampur Tiraha'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="w-3.5 h-3.5 text-[var(--event-accent-text)]" aria-hidden="true" />
                {language === 'hi' ? 'दिन और शाम के समारोह' : 'Daytime & evening functions'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 border-t border-[var(--event-border)]">
            {pageCopy.guide.map((item, idx) => (
              <article
                key={item.title}
                className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[4.5rem_1fr] gap-4 sm:gap-7 border-b border-[var(--event-border)] py-6 sm:py-7"
              >
                <span className="font-mono text-[12px] tabular-nums text-[var(--event-detail)] pt-1">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-display text-[clamp(1.3rem,2vw,1.65rem)] font-semibold leading-[1.3] text-[var(--event-text)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-[65ch] text-[14.5px] leading-[1.75] text-[var(--event-text-secondary)]">
                    {item.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Image-led event index */}
      <section className="dp-section border-b border-[var(--event-border)]" style={{ backgroundColor: 'var(--event-panel-bg)' }}>
        <div className="dp-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div className="max-w-2xl">
              <h2 className="font-display text-[clamp(1.7rem,3.2vw,2.8rem)] font-semibold leading-[1.14] text-[var(--event-text)]">
                {pageCopy.cardsTitle}
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-[var(--event-text-secondary)]">
                {pageCopy.cardsDescription}
              </p>
            </div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--event-text-muted)] max-w-[22ch] leading-[1.6]">
              {pageCopy.meta}
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-x-7 gap-y-10">
            {data.events.map((ev, index) => {
              const theme = EVENT_THEMES[ev.themeKey];
              const story = eventStory(ev.themeKey);
              const img = mediaById.get(ev.imageId);
              const path = getEventPath(ev);
              const title = story?.heroTitle || ev.title;
              const label = labelFor(ev.themeKey);
              return (
                <StaggerCard key={ev.id}>
                  <article className="group h-full flex flex-col rounded-[20px] border border-[var(--event-border)] bg-[var(--dp-white)] p-4 sm:p-5 shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] hover:border-[var(--dp-gold)]/70 hover:-translate-y-0.5 transition-all duration-200">
                    <AppLink
                      to={path}
                      className="relative block aspect-[16/10] overflow-hidden rounded-[14px] border border-[var(--event-border)]"
                      aria-label={`${pageCopy.cardsCta}: ${ev.title}`}
                    >
                      <BrandImage
                        media={img}
                        fallbackLabel={ev.title}
                        showSampleTag
                        className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <span
                        className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.11em] backdrop-blur-sm"
                        style={{ backgroundColor: 'rgba(18, 8, 14, 0.65)', color: '#FFFDF9' }}
                      >
                        <span className="font-mono text-[9px] opacity-75">{String(index + 1).padStart(2, '0')}</span>
                        {label}
                      </span>
                    </AppLink>

                    <div className="flex-1 flex flex-col pt-5 px-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pb-3 border-b border-[var(--event-border)]">
                        <PaletteSwatches
                          accentHex={theme.accentHex}
                          surfaceHex={theme.surfaceHex}
                          detailHex={theme.detailHex}
                          borderHex={theme.borderHex}
                        />
                        <span className="text-[10.5px] uppercase tracking-[0.08em] text-[var(--event-text-muted)]">
                          {isHindi ? TIME_WINDOW_HI[ev.themeKey] : theme.defaultTimeWindow}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-[clamp(1.55rem,2.4vw,2rem)] font-semibold leading-[1.18] text-[var(--event-text)]">
                        <AppLink to={path} className="hover:text-[var(--event-accent-text)] transition-colors">
                          {title}
                        </AppLink>
                      </h3>
                      <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[var(--event-text-secondary)]">
                        {story?.heroDescription || ev.summary}
                      </p>
                      <div className="mt-auto pt-5 mt-5 border-t border-[var(--event-border)]/70 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
                        <AppLink
                          to={path}
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--event-accent-text)] hover:underline underline-offset-4"
                        >
                          {pageCopy.cardsCta}
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </AppLink>
                        <AppLink
                          to={`/book-now?event=${encodeURIComponent(ev.title)}`}
                          className="inline-flex items-center justify-center min-h-[36px] px-4 py-1.5 rounded-full text-[12px] font-semibold border border-[var(--event-border)] text-[var(--event-text)] hover:border-[var(--event-accent)] transition-colors whitespace-nowrap"
                        >
                          {pageCopy.enquire}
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

      {/* Wedding-week sequencing is useful, specific, and links the five pages together */}
      <section className="dp-section" style={{ backgroundImage: 'var(--event-band-grad)' }}>
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--event-accent-text)] mb-3">
              {pageCopy.sequenceEyebrow}
            </p>
            <h2 className="font-display text-[clamp(1.7rem,3.3vw,2.9rem)] font-semibold leading-[1.12] text-[var(--event-text)]">
              {pageCopy.sequenceTitle}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.75] text-[var(--event-text-secondary)]">
              {pageCopy.sequenceDescription}
            </p>
            <PrimaryButton to="/wedding-venue-in-gorakhpur" className="mt-6">
              {pageCopy.sequenceCta}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </PrimaryButton>
          </div>

          <div className="lg:col-span-7">
            {weddingWeek.map((step, idx) => {
              const ev = data.events.find((item) => item.themeKey === step.themeKey);
              const path = ev ? getEventPath(ev) : '/events';
              return (
                <AppLink
                  key={step.label}
                  to={path}
                  className="group grid grid-cols-[2.4rem_1fr_auto] sm:grid-cols-[3.5rem_1fr_auto] gap-4 sm:gap-6 items-start border-t border-[var(--event-border)] py-5 sm:py-6 last:border-b"
                >
                  <span className="font-mono text-[11.5px] tabular-nums text-[var(--event-detail)] pt-1">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>
                    <span className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--event-text-muted)]">
                      {step.time}
                    </span>
                    <span className="mt-1 block font-display text-[clamp(1.3rem,2vw,1.65rem)] font-semibold text-[var(--event-text)] group-hover:text-[var(--event-accent-text)] transition-colors">
                      {step.label}
                    </span>
                    <span className="mt-1.5 block max-w-[58ch] text-[13.5px] leading-[1.65] text-[var(--event-text-secondary)]">
                      {step.body}
                    </span>
                  </span>
                  <ArrowRight
                    className="w-4 h-4 mt-2 text-[var(--event-accent-text)] transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </AppLink>
              );
            })}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[var(--event-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                {language === 'hi' ? 'इनडोर हॉल + खुला लॉन' : 'Indoor hall + open lawn'}
              </span>
              <span>{language === 'hi' ? 'हर तारीख की पुष्टि अलग से' : 'Each date confirmed separately'}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
