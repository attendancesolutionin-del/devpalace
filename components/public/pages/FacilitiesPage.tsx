'use client';

import React from 'react';
import { ArrowRight, Building2, Car, CheckCircle2, Clock3, ShieldCheck, Sparkles, UtensilsCrossed } from 'lucide-react';
import { BrandImage, HeroSecondaryButton, PhotoHero, PrimaryButton, SectionHeading } from '../ui/BrandUi';
import { StaggerCard, StaggerGrid } from '../ui/MotionPrimitives';
import { AppLink } from '../../../lib/app-nav';
import { useLanguage } from '../../../lib/i18n';
import { getTranslatedFacility } from '../../../lib/facilities-hi';
import { getTranslatedSpace } from '../../../lib/spaces-hi';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

function facilityIcon(category: string) {
  const key = category.toLowerCase();
  if (key.includes('parking') || key.includes('access')) return Car;
  if (key.includes('dining') || key.includes('catering')) return UtensilsCrossed;
  if (key.includes('comfort') || key.includes('hall') || key.includes('ac')) return Building2;
  if (key.includes('timing') || key.includes('visit')) return Clock3;
  return Sparkles;
}

export function FacilitiesPage({ data }: { data: PublicSiteBootstrap }) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const mediaById = new Map(data.media.map((m) => [m.id, m]));
  const heroPhoto = data.media.find((m) => m.category === 'banquet-hall') || data.media[0];
  const featuredSpaces = data.spaces.slice(0, 2);

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={heroPhoto}
        fallbackLabel={isHindi ? 'देव पैलेस की सुविधाएँ' : 'Dev Palace Facilities'}
        breadcrumbs={[{ label: isHindi ? 'होम' : 'Home', to: '/' }, { label: isHindi ? 'सुविधाएँ' : 'Facilities' }]}
        eyebrow={isHindi ? 'वेन्यू सुविधाएँ' : 'VENUE FACILITIES'}
        title={isHindi ? 'जो सुविधाएँ पक्की हैं, वही बताई जाती हैं।' : 'Banquet hall facilities and visitor details in Gorakhpur.'}
        description={
          isHindi
            ? 'देव पैलेस केवल पुष्ट सुविधाओं की जानकारी देता है। बैठक की व्यवस्था, पार्किंग और पावर बैकअप जैसी बातें वेन्यू विज़िट के दौरान साफ़ की जा सकती हैं।'
            : 'Dev Palace publishes only confirmed facility information. Specific seating layouts, parking arrangements, and power backup details can be reviewed during your venue consultation.'
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <PrimaryButton to="/book-now">
            <span>{isHindi ? 'सुविधाएँ देखने की विज़िट तय करें' : 'Enquire for Facility Walkthrough'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </PrimaryButton>
          <HeroSecondaryButton to="/banquet-spaces">
            {isHindi ? 'बैंक्वेट स्पेस देखें' : 'Explore Banquet Spaces'}
          </HeroSecondaryButton>
        </div>
      </PhotoHero>

      <section className="dp-section">
        <div className="dp-container">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.facilities.map((fac) => {
              const translated = getTranslatedFacility(fac.id, language);
              const Icon = facilityIcon(fac.category);
              const confirmed = fac.verificationStatus === 'confirmed';
              return (
                <StaggerCard key={fac.id}>
                  <article className="group h-full bg-[var(--dp-white)] rounded-[18px] border border-[var(--dp-border)] p-6 sm:p-7 shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] hover:border-[var(--dp-gold)]/70 hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 mb-4">
                      <span className="inline-flex min-w-0 items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[var(--dp-berry-dark)]">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--dp-champagne-soft)] border border-[var(--dp-gold)]/40 text-[var(--dp-berry-dark)]">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        {isHindi && translated ? translated.category : fac.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${confirmed
                            ? 'bg-[var(--dp-success-soft)] text-[var(--dp-success)]'
                            : 'bg-[var(--dp-warning-soft)] text-[var(--dp-warning)]'
                          }`}
                      >
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        {confirmed
                          ? isHindi
                            ? 'पुष्ट'
                            : 'Verified'
                          : isHindi
                            ? 'पूछताछ पर पुष्टि'
                            : 'Confirm on Enquiry'}
                      </span>
                    </div>
                    <h2 className="font-display text-[24px] font-semibold leading-[1.25] text-[var(--dp-text)]">
                      {isHindi && translated ? translated.title : fac.title}
                    </h2>
                    <p className="mt-2.5 text-[15px] leading-[1.75] text-[var(--dp-text-secondary)]">
                      {isHindi && translated ? translated.description : fac.description}
                    </p>
                  </article>
                </StaggerCard>
              );
            })}
          </StaggerGrid>

          {featuredSpaces.length > 0 ? (
            <div className="mt-16 pt-14 border-t border-[var(--dp-border)]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <SectionHeading
                  eyebrow={isHindi ? 'परिसर की झलक' : 'VENUE SPACES'}
                  title={
                    isHindi
                      ? 'दोनों सेटिंग — हॉल और लॉन — एक ही पते पर।'
                      : 'Two distinct settings at one Khorabar address.'
                  }
                  description={
                    isHindi
                      ? 'रामपुर तिराहा, खोराबर में वातानुकूलित इनडोर बैंक्वेट हॉल और खुला सेलिब्रेशन लॉन दोनों उपलब्ध हैं।'
                      : 'Compare our air-conditioned indoor hall and open-air celebration lawn before scheduling your venue walkthrough.'
                  }
                />
                <AppLink
                  to="/gallery"
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--dp-berry-dark)] hover:underline underline-offset-4 shrink-0"
                >
                  <span>{isHindi ? 'पूरी गैलरी देखें' : 'View full gallery'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </AppLink>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {featuredSpaces.map((space) => {
                  const img = mediaById.get(space.imageId);
                  const translatedSpace = getTranslatedSpace(space.id, language);
                  const displayName = translatedSpace?.name || space.name;
                  return (
                    <AppLink
                      key={space.id}
                      to={`/banquet-spaces/${space.slug}`}
                      className="group overflow-hidden rounded-[18px] border border-[var(--dp-border)] bg-[var(--dp-white)] shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] hover:border-[var(--dp-gold)]/70 transition-all duration-200 flex flex-col"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <BrandImage
                          media={img}
                          fallbackLabel={displayName}
                          showSampleTag
                          className="transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                        <div className="absolute bottom-0 left-0 max-w-[calc(100%-1rem)] rounded-tr-[16px] bg-[var(--dp-white)] px-4 sm:px-5 py-2.5">
                          <span className="block break-words font-display text-[18px] sm:text-[21px] font-semibold leading-[1.2] text-[var(--dp-berry-dark)]">
                            {displayName}
                          </span>
                        </div>
                      </div>
                      <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                        <p className="text-[14px] leading-[1.6] text-[var(--dp-text-secondary)]">
                          {translatedSpace?.description || space.shortDescription}
                        </p>
                        <ArrowRight
                          className="w-4 h-4 shrink-0 text-[var(--dp-berry-dark)] transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </div>
                    </AppLink>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="mt-12 rounded-[18px] bg-[var(--dp-espresso)] text-[var(--dp-cream)] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E8C98C] mb-2">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                {isHindi ? 'सीधी वेन्यू विज़िट' : 'DIRECT WALKTHROUGH'}
              </p>
              <h3 className="font-display text-2xl sm:text-[28px] font-semibold leading-[1.2]">
                {isHindi ? 'किसी खास सुविधा के बारे में पूछना है?' : 'Need specific venue facility details?'}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.7] text-[var(--dp-cream)]/75">
                {isHindi
                  ? 'अपने समारोह की तारीख और ज़रूरतें भेजिए — टीम हर व्यवस्था पर आपके साथ चलेगी।'
                  : 'Submit your event details and our team will walk you through every arrangement.'}
              </p>
            </div>
            <PrimaryButton to="/book-now">{isHindi ? 'पूछताछ करें' : 'Enquire Now'}</PrimaryButton>
          </div>
        </div>
      </section>
    </div>
  );
}
