'use client';

import React from 'react';
import { PhotoHero, PrimaryButton } from '../ui/BrandUi';
import { SITE_HOST } from '../../../config/site';
import { useLanguage } from '../../../lib/i18n';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function LegalPage({
  data,
  type,
}: {
  data: PublicSiteBootstrap;
  type: 'privacy' | 'terms';
}) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const isPrivacy = type === 'privacy';
  const paragraphs = isHindi
    ? isPrivacy
      ? [
          'देव पैलेस केवल वेन्यू की उपलब्धता के अनुरोधों का जवाब देने और साइट विज़िट की व्यवस्था करने के लिए पूछताछ फ़ॉर्म से भेजी गई संपर्क जानकारी संग्रहित करता है।',
          'हम आगंतुकों की पूछताछ की जानकारी न बेचते हैं, न किराए पर देते हैं और न प्रकाशित करते हैं। पूछताछ का रिकॉर्ड ग्राहक-सहायता के लिए सुरक्षित रखा जाता है और वेन्यू प्रबंधन को सीधे अनुरोध करने पर हटाया जा सकता है।',
        ]
      : [
          `${SITE_HOST} पर ऑनलाइन पूछताछ भेजने से वेन्यू की बुकिंग या भुगतान का समझौता पक्का नहीं होता।`,
          'वेन्यू की तारीखें, मेहमानों की क्षमता, अनुमत सुविधाएँ और बुकिंग की सभी शर्तें केवल देव पैलेस प्रबंधन के साथ लिखित में या व्यक्तिगत रूप से पुष्ट की जाती हैं।',
        ]
    : isPrivacy
      ? data.pages.legal.privacyPolicyParagraphs
      : data.pages.legal.termsParagraphs;

  return (
    <div className="bg-[var(--dp-white)]">
      <PhotoHero
        media={data.media[0]}
        fallbackLabel={isHindi ? 'देव पैलेस वेन्यू नियम' : 'Dev Palace Legal Information'}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          {
            label: isPrivacy
              ? isHindi
                ? 'गोपनीयता नीति'
                : 'Privacy Policy'
              : isHindi
                ? 'नियम एवं शर्तें'
                : 'Terms & Conditions',
          },
        ]}
        eyebrow={isHindi ? 'देव पैलेस वेन्यू नियम' : 'DEV PALACE VENUE POLICIES'}
        title={
          isPrivacy
            ? isHindi
              ? 'गोपनीयता नीति'
              : 'Privacy Policy'
            : isHindi
              ? 'नियम एवं शर्तें'
              : 'Terms & Conditions'
        }
        description={
          isHindi
            ? `देव पैलेस, गोरखपुर के लिए आधिकारिक पूछताछ और वेन्यू जानकारी।`
            : `Official enquiry handling and venue information for ${data.business.brandName}, Gorakhpur.`
        }
      />
      <div className="dp-section-compact">
        <div className="dp-container max-w-3xl text-[16px] leading-[1.8] text-[var(--dp-text-secondary)]">
          <h2 className="font-display text-[clamp(1.6rem,2.4vw,2rem)] font-semibold leading-[1.2] text-[var(--dp-text)] mb-2">
            {isPrivacy
              ? isHindi
                ? 'यह गोपनीयता नीति क्या कवर करती है'
                : 'What this privacy policy covers'
              : isHindi
                ? 'वेन्यू पूछताछ की शर्तें सरल भाषा में'
                : 'Venue enquiry terms in plain language'}
          </h2>
          <p className="text-[13px] text-[var(--dp-text-muted)] mb-6">
            {isHindi ? 'अंतिम अपडेट' : 'Last updated'}: {data.pages.updatedAt.slice(0, 10)}
          </p>
          <div className="space-y-5">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="mt-9 pt-6 border-t border-[var(--dp-border)] flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <p className="text-[14px] text-[var(--dp-text-secondary)]">
              {isPrivacy
                ? isHindi
                  ? 'अपनी पूछताछ की जानकारी के बारे में संपर्क करना है?'
                  : 'Questions about your enquiry details?'
                : isHindi
                  ? 'अपनी पसंदीदा तारीख की उपलब्धता पूछनी है?'
                  : 'Ready to check availability for your preferred date?'}
            </p>
            <PrimaryButton to={isPrivacy ? '/contact' : '/book-now'}>
              {isPrivacy
                ? isHindi
                  ? 'संपर्क एवं पता'
                  : 'Contact & Directions'
                : isHindi
                  ? 'उपलब्धता पूछें'
                  : 'Check Availability'}
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}
