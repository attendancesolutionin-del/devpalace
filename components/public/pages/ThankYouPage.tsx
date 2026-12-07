'use client';

import React from 'react';
import { HeroSecondaryButton, PhotoHero, PrimaryButton } from '../ui/BrandUi';
import { useLanguage } from '../../../lib/i18n';
import type { MediaItem } from '../../../lib/shared/schemas';

export function ThankYouPage({ heroMedia }: { heroMedia?: MediaItem }) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  return (
    <PhotoHero
      media={heroMedia}
      fallbackLabel={isHindi ? 'देव पैलेस गोरखपुर' : 'Dev Palace Gorakhpur'}
      breadcrumbs={[
        { label: isHindi ? 'होम' : 'Home', to: '/' },
        { label: isHindi ? 'पूछताछ दर्ज हुई' : 'Enquiry Received' },
      ]}
      eyebrow={isHindi ? 'पूछताछ दर्ज हुई' : 'ENQUIRY RECORDED'}
      title={isHindi ? 'आपकी पूछताछ के लिए धन्यवाद' : 'Thank You for Your Enquiry'}
      description={
        isHindi
          ? 'आपकी इवेंट पूछताछ दर्ज कर ली गई है। उपलब्धता और बुकिंग की शर्तें देव पैलेस प्रबंधन टीम अलग से पुष्ट करेगी।'
          : 'Your event enquiry has been recorded. Availability and booking terms are confirmed separately by the Dev Palace management team.'
      }
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-wrap justify-center gap-3.5">
        <PrimaryButton to="/">{isHindi ? 'होम पर लौटें' : 'Return to Home'}</PrimaryButton>
        <HeroSecondaryButton to="/banquet-spaces">
          {isHindi ? 'स्पेस देखें' : 'Explore Spaces'}
        </HeroSecondaryButton>
      </div>
    </PhotoHero>
  );
}
