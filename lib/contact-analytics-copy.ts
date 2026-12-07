import type { Language } from './language';
import type { ContactCtaKind } from './shared/schemas';

export interface ContactCtaCopy {
  title: string;
  subtitle: string;
  error: string;
}

/** Copy for the CMS call/WhatsApp analytics module, in both website languages. */
export const CONTACT_CTA_COPY: Record<Language, ContactCtaCopy> = {
  en: {
    title: 'Call & WhatsApp Clicks',
    subtitle:
      'Every call and WhatsApp button tapped on the website is counted here, with the page it came from, the language the visitor was browsing in, and the date and time.',
    error: 'Unable to load call and WhatsApp clicks right now.',
  },
  hi: {
    title: 'कॉल एवं व्हाट्सऐप क्लिक',
    subtitle:
      'वेबसाइट पर जितनी बार कॉल या व्हाट्सऐप बटन दबाया गया है, वह सब यहाँ दिखता है — साथ में पेज, विज़िटर की भाषा, और तारीख-समय।',
    error: 'कॉल और व्हाट्सऐप क्लिक अभी लोड नहीं हो पाए।',
  },
};

export const CONTACT_CTA_STATUS_COPY: Record<
  Language,
  {
    heading: string;
    details: string;
    noClicks: string;
    dailyHeading: string;
    dailyDescription: string;
    recentHeading: string;
    recentDescription: string;
    exportCsv: string;
    exported: string;
    exportFailed: string;
    pageFilter: string;
    pageFilterLabel: string;
    allPages: string;
    kindLabel: string;
    kindAll: string;
    langHeading: string;
    deviceHeading: string;
    emptyPrompt: string;
  }
> = {
  en: {
    heading: 'Call & WhatsApp Traffic',
    details:
      'Only real button taps are counted — the CMS, bots and preview loads are ignored. Times are shown in India Standard Time.',
    noClicks: 'No call or WhatsApp taps recorded for this period yet.',
    dailyHeading: 'Day-by-day clicks',
    dailyDescription: 'Counted across every page of the website.',
    recentHeading: 'Latest taps',
    recentDescription: 'Newest 60 taps with date, time and page.',
    exportCsv: 'Export CSV',
    exported: 'Call & WhatsApp clicks exported.',
    exportFailed: 'Unable to export clicks right now.',
    pageFilter: 'Page',
    pageFilterLabel: 'Show only taps from one page',
    allPages: 'All pages',
    kindLabel: 'Button',
    kindAll: 'Call + WhatsApp',
    langHeading: 'Language of visitor',
    deviceHeading: 'Device',
    emptyPrompt:
      'Clicks appear here within a moment of a visitor tapping call or WhatsApp on the public website.',
  },
  hi: {
    heading: 'कॉल एवं व्हाट्सऐप ट्रैफ़िक',
    details:
      'सिर्फ़ असली बटन क्लिक गिने जाते हैं — CMS, बॉट और टेस्ट लोड शामिल नहीं हैं। समय भारतीय मानक समय (IST) में है।',
    noClicks: 'इस अवधि में अभी कोई कॉल या व्हाट्सऐप क्लिक दर्ज नहीं हुआ।',
    dailyHeading: 'दिन-प्रतिदिन क्लिक',
    dailyDescription: 'वेबसाइट के सभी पेजों को मिलाकर।',
    recentHeading: 'हाल के क्लिक',
    recentDescription: 'नए 60 क्लिक — तारीख, समय और पेज के साथ।',
    exportCsv: 'CSV डाउनलोड करें',
    exported: 'कॉल और व्हाट्सऐप क्लिक एक्सपोर्ट हो गए।',
    exportFailed: 'अभी क्लिक एक्सपोर्ट नहीं हो पाए।',
    pageFilter: 'पेज',
    pageFilterLabel: 'सिर्फ़ एक पेज के क्लिक दिखाएँ',
    allPages: 'सभी पेज',
    kindLabel: 'बटन',
    kindAll: 'कॉल + व्हाट्सऐप',
    langHeading: 'विज़िटर की भाषा',
    deviceHeading: 'डिवाइस',
    emptyPrompt:
      'जैसे ही कोई विज़िटर वेबसाइट पर कॉल या व्हाट्सऐप दबाता है, वह क्लिक यहाँ कुछ ही देर में दिखने लगता है।',
  },
};

export const CONTACT_CTA_KIND_LABELS: Record<Language, Record<ContactCtaKind, string>> = {
  en: { call: 'Phone call', whatsapp: 'WhatsApp' },
  hi: { call: 'फ़ोन कॉल', whatsapp: 'व्हाट्सऐप' },
};

/** Human label for the URL a tap came from, e.g. /gallery → "Photo Gallery". */
export function contactCtaPageLabel(slug: string, language: Language): string {
  if (slug === '/' || slug === '/hi') return language === 'hi' ? 'होम पेज' : 'Home page';
  return contactCtaRouteLabel(slug, language);
}

const PAGE_SLUG_LABELS: Record<string, { en: string; hi: string }> = {
  '/gallery': { en: 'Photo Gallery', hi: 'फ़ोटो गैलरी' },
  '/book-now': { en: 'Booking Enquiry', hi: 'बुकिंग पूछताछ' },
  '/contact': { en: 'Contact & Location', hi: 'संपर्क एवं पता' },
  '/about': { en: 'About Dev Palace', hi: 'देव पैलेस के बारे में' },
  '/events': { en: 'Celebrations', hi: 'उत्सव' },
  '/banquet-spaces': { en: 'Banquet Spaces', hi: 'बैंक्वेट स्पेस' },
  '/facilities': { en: 'Facilities', hi: 'सुविधाएँ' },
  '/catering': { en: 'Catering', hi: 'कैटरिंग' },
  '/blog': { en: 'Journal', hi: 'ब्लॉग' },
  '/privacy-policy': { en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
  '/terms-and-conditions': { en: 'Terms & Conditions', hi: 'नियम एवं शर्तें' },
};

function contactCtaRouteLabel(slug: string, language: Language): string {
  const known = PAGE_SLUG_LABELS[slug];
  if (known) return known[language];
  if (slug.startsWith('/banquet-spaces/')) {
    return language === 'hi' ? 'बैंक्वेट स्पेस पेज' : 'Banquet space page';
  }
  if (slug.startsWith('/events/') || slug.includes('gorakhpur')) {
    return language === 'hi' ? 'उत्सव पेज' : 'Celebration page';
  }
  if (slug.startsWith('/blog/')) return language === 'hi' ? 'ब्लॉग पोस्ट' : 'Journal article';
  return slug;
}
