'use client';

import React from 'react';
import { HeroSecondaryButton, PhotoHero, PrimaryButton } from '../ui/BrandUi';
import { useLanguage } from '../../../lib/i18n';
import type { MediaItem } from '../../../lib/shared/schemas';

export function NotFoundPage({ heroMedia }: { heroMedia?: MediaItem }) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  return (
    <PhotoHero
      media={heroMedia}
      fallbackLabel={isHindi ? 'देव पैलेस गोरखपुर' : 'Dev Palace Gorakhpur'}
      breadcrumbs={[
        { label: isHindi ? 'होम' : 'Home', to: '/' },
        { label: isHindi ? 'पेज नहीं मिला' : 'Page Not Found' },
      ]}
      eyebrow={isHindi ? 'पेज नहीं मिला' : 'PAGE NOT FOUND'}
      title={isHindi ? 'यह पेज नहीं मिल रहा।' : 'We couldn’t find that page.'}
      description={
        isHindi
          ? 'पेज हटा दिया गया हो या उसका पता बदल गया हो। हमारे बैंक्वेट स्पेस देखें या सीधे पूछताछ भेजें।'
          : 'The page may have moved or been unpublished. Explore our banquet spaces or send an enquiry directly.'
      }
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-wrap justify-center gap-3.5">
        <PrimaryButton to="/">{isHindi ? 'होम पर लौटें' : 'Back to Home'}</PrimaryButton>
        <HeroSecondaryButton to="/book-now">
          {isHindi ? 'पूछताछ भेजें' : 'Send an Enquiry'}
        </HeroSecondaryButton>
      </div>
    </PhotoHero>
  );
}
