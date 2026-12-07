'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { HeroSecondaryButton, PhotoHero, PrimaryButton } from '../ui/BrandUi';
import { useLanguage } from '../../../lib/i18n';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

const CATERING_NOTES_HI = [
  'समारोह के लिए शुद्ध शाकाहारी और पारिवारिक भोज की व्यवस्था पर सीधे टीम से चर्चा की जाती है।',
  'मेन्यू, स्टार्टर्स, मिठाइयाँ और परोसने की शैली मेहमानों की संख्या और कार्यक्रम के समय के अनुसार तय होती है।',
  'वेबसाइट पर कोई तय प्रति-प्लेट दर या पैकेज नहीं दिया गया है; तारीख के अनुसार सीधी बात करें।',
];

export function CateringPage({ data }: { data: PublicSiteBootstrap }) {
  const { catering } = data.pages;
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const heroPhoto = data.media.find((m) => m.category === 'catering') || data.media[0];

  if (!catering.enabled) {
    return (
      <PhotoHero
        media={heroPhoto}
        fallbackLabel={isHindi ? 'देव पैलेस कैटरिंग' : 'Dev Palace Catering'}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          { label: isHindi ? 'कैटरिंग' : 'Catering' },
        ]}
        eyebrow={isHindi ? 'खानपान एवं कैटरिंग' : 'DINING & CATERING'}
        title={isHindi ? 'कैटरिंग और भोज की जानकारी' : 'Catering Information'}
        description={
          isHindi
            ? 'खानपान के विकल्प, मेन्यू और व्यवस्था से जुड़े नियम वेन्यू विज़िट या पूछताछ के दौरान देव पैलेस प्रबंधन से सीधे तय किए जाते हैं। अपनी आवश्यकताएँ साझा करने के लिए पूछताछ भेजें।'
            : 'Catering options and dining policies are discussed directly with Dev Palace management during venue consultations. Send an enquiry to review your requirements.'
        }
        maxWidthClass="max-w-2xl"
      >
        <div className="flex flex-wrap justify-center gap-3.5">
          <PrimaryButton to="/book-now">
            {isHindi ? 'पूछताछ भेजें' : 'Send an Enquiry'}
          </PrimaryButton>
          <HeroSecondaryButton to="/">
            {isHindi ? 'होम पेज पर लौटें' : 'Return Home'}
          </HeroSecondaryButton>
        </div>
      </PhotoHero>
    );
  }

  const notes = isHindi ? CATERING_NOTES_HI : catering.notes;

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={heroPhoto}
        fallbackLabel={isHindi ? 'देव पैलेस खानपान एवं कैटरिंग' : 'Dev Palace Dining & Catering'}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          { label: isHindi ? 'कैटरिंग' : 'Catering' },
        ]}
        eyebrow={isHindi ? 'खानपान एवं कैटरिंग' : 'DINING & CATERING'}
        title={isHindi ? 'समारोह के अनुसार खानपान और भोज की व्यवस्था' : catering.headline}
        description={
          isHindi
            ? 'शादी, रिसेप्शन, हल्दी, मेहंदी और पारिवारिक कार्यक्रमों के लिए भोजन की शैली और व्यवस्था पर देव पैलेस टीम से सीधी बात करें।'
            : catering.description
        }
      >
        <PrimaryButton to="/book-now">
          {isHindi ? 'खानपान की आवश्यकताओं पर बात करें' : 'Discuss Dining Requirements'}
        </PrimaryButton>
      </PhotoHero>
      <section className="dp-section">
        <div className="dp-container max-w-3xl space-y-6">
          <ul className="bg-[var(--dp-white)] rounded-[16px] border border-[var(--dp-border)] divide-y divide-[var(--dp-border)]">
            {notes.map((note) => (
              <li key={note} className="p-5 flex items-start gap-3 text-[15px]">
                <Check className="w-5 h-5 text-[var(--dp-berry)] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
          <PrimaryButton to="/book-now">
            {isHindi ? 'खानपान की आवश्यकताओं पर बात करें' : 'Discuss Dining Requirements'}
          </PrimaryButton>
        </div>
      </section>
    </div>
  );
}
