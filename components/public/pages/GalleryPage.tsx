'use client'

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BrandImage,
  PhotoHero,
  PrimaryButton,
} from '../ui/BrandUi';
import { LightboxModal } from '../ui/LightboxModal';
import { DP_EASE, EditorialReveal } from '../ui/MotionPrimitives';
import { useLanguage } from '../../../lib/i18n';
import { resolveMediaAlt, resolveMediaCaption, resolveMediaCategory } from '../../../lib/media-hi';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function GalleryPage({ data }: { data: PublicSiteBootstrap }) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const orderedMedia = useMemo(
    () => [...data.media].sort((a, b) => a.sortOrder - b.sortOrder || a.uploadedAt.localeCompare(b.uploadedAt)),
    [data.media],
  );

  const galleryMedia = useMemo(() => {
    const real = orderedMedia.filter((m) => !m.isSamplePreview);
    return real.length > 0 ? real : orderedMedia;
  }, [orderedMedia]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(galleryMedia.map((m) => m.category)));
    return ['all', ...unique];
  }, [galleryMedia]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return galleryMedia;
    return galleryMedia.filter((m) => m.category === selectedCategory);
  }, [galleryMedia, selectedCategory]);

  const hasSamples = filtered.some((m) => m.isSamplePreview);
  const heroMedia =
    orderedMedia.find((m) => m.id === data.pages.images.galleryHeroImageId) ||
    orderedMedia.find((m) => m.featured) ||
    orderedMedia[0];
  const categoryLabel = (cat: string) => {
    if (cat === 'all') return isHindi ? 'सभी तस्वीरें' : 'All Photos';
    const found = galleryMedia.find((m) => m.category === cat);
    return isHindi && found ? resolveMediaCategory(found, language) : cat.replace('-', ' ');
  };

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={heroMedia}
        fallbackLabel={isHindi ? 'देव पैलेस फ़ोटो गैलरी' : 'Dev Palace Photo Gallery'}
        breadcrumbs={[{ label: isHindi ? 'होम' : 'Home', to: '/' }, { label: isHindi ? 'फ़ोटो गैलरी' : 'Photo Gallery' }]}
        eyebrow={isHindi ? 'फ़ोटो गैलरी · देव पैलेस गोरखपुर' : 'PHOTO GALLERY · DEV PALACE GORAKHPUR'}
        title={isHindi ? 'वेन्यू का माहौल, एक-एक झलक में।' : 'Banquet hall and lawn photos from Khorabar, Gorakhpur.'}
        description={
          isHindi
            ? 'इनडोर हॉल की बैठक, खुले लॉन की रस्में और शाम की रोशनी — गोरखपुर के हमारे स्पेस की तस्वीरें देखें।'
            : 'Browse indoor hall seating, open-air ceremony decor, and evening lighting across our Gorakhpur venue spaces.'
        }
        maxWidthClass="max-w-4xl"
      >
        <div
          role="group"
          aria-label={isHindi ? 'श्रेणी के अनुसार तस्वीरें छाँटें' : 'Filter gallery photographs by category'}
          className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-[22px] bg-white/10 backdrop-blur-sm border border-[#E8C98C]/35"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const label = categoryLabel(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`relative px-4 py-2 rounded-full text-[13px] font-semibold capitalize whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--dp-berry-deep)]'
                    : 'text-[#EFE4DC] hover:text-white'
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="gallery-filter-pill"
                    transition={{ duration: 0.22, ease: DP_EASE }}
                    className="absolute inset-0 rounded-full bg-[#FFFDF9] border border-[#E8C98C] shadow-[var(--dp-shadow-xs)]"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </PhotoHero>

      <section className="dp-section">
        <div className="dp-container space-y-8">
          {hasSamples ? (
            <div className="rounded-[12px] border border-[var(--dp-border)] bg-[var(--dp-white)] px-5 py-3.5 text-[13px] text-[var(--dp-text-secondary)]">
              {isHindi ? (
                <>
                  <strong>नमूना तस्वीरें</strong> वेन्यू की बैठक और रोशनी का अंदाज़ा देती हैं। देव पैलेस की वास्तविक तस्वीरें ओनर CMS के ज़रिए अपलोड होती हैं।
                </>
              ) : (
                <>
                  Images marked <strong>Illustrative preview</strong> demonstrate layout and lighting themes while verified Dev Palace photographs are uploaded via the Owner CMS.
                </>
              )}
            </div>
          ) : null}

          {filtered.length === 0 ? (
            <div className="rounded-[16px] border border-[var(--dp-border)] bg-[var(--dp-white)] p-12 text-center space-y-4">
              <p className="font-display text-2xl font-semibold text-[var(--dp-text)]">
                {isHindi ? 'इस श्रेणी में अभी कोई तस्वीर प्रकाशित नहीं है।' : 'No photographs published in this category yet.'}
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline cursor-pointer"
              >
                {isHindi ? 'सभी तस्वीरें दिखाएँ' : 'Show all photographs'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item, idx) => (
                <motion.figure
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, delay: Math.min(idx * 0.04, 0.24), ease: DP_EASE }}
                  className="bg-[var(--dp-white)] rounded-[14px] border border-[var(--dp-border)] overflow-hidden flex flex-col shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] transition-shadow duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={
                      isHindi
                        ? `तस्वीर देखें: ${resolveMediaAlt(item, language)}`
                        : `Inspect photograph: ${item.altText}`
                    }
                    className="aspect-[4/3] w-full overflow-hidden group cursor-pointer"
                  >
                    <BrandImage
                      media={item}
                      showSampleTag
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </button>
                  <figcaption className="p-4 text-[13px] text-[var(--dp-text-secondary)] space-y-1">
                    <div className="text-[11px] uppercase tracking-wider text-[var(--dp-text-muted)]">
                      {resolveMediaCategory(item, language)}
                    </div>
                    <p className="font-medium text-[var(--dp-text)] leading-[1.5]">
                      {resolveMediaCaption(item, language)}
                    </p>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          )}

          <EditorialReveal className="pt-4 flex justify-center">
            <PrimaryButton to="/book-now">
              {isHindi ? 'अपनी तारीख के बारे में पूछें' : 'Enquire About Your Event Date'}
            </PrimaryButton>
          </EditorialReveal>
        </div>
      </section>

      <LightboxModal
        items={filtered}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
