import type { Language } from './language';

export type TranslatedFacility = {
  title: string;
  description: string;
  category: string;
};

const FACILITY_COPY_HI: Record<string, TranslatedFacility> = {
  'fac-ac-space': {
    title: 'वातानुकूलित हॉल का विकल्प',
    description:
      'पूरे साल आरामदायक रहने के लिए तापमान-नियंत्रित इनडोर बैंक्वेट जगह। सटीक विवरण वेन्यू टीम से पुष्टि करें।',
    category: 'आराम',
  },
  'fac-open-air': {
    title: 'खुले लॉन का विकल्प',
    description:
      'शाम के रिसेप्शन और दिन की रस्मों के लिए बाहर की सेलिब्रेशन जगह। विवरण वेन्यू टीम से पुष्टि करें।',
    category: 'स्पेस',
  },
  'fac-landmark': {
    title: 'खोराबर और देवरिया रोड लैंडमार्क',
    description:
      'रामपुर तिराहा, खोराबर, गोरखपुर में संस्कृति पब्लिक स्कूल और इंजीनियरिंग कॉलेज के पास — मेहमानों को रास्ता ढूँढना आसान।',
    category: 'पहुँच',
  },
  'fac-walkthrough': {
    title: 'वेन्यू की व्यक्तिगत विज़िट',
    description:
      'तारीख के लिए पूछताछ भेजने के बाद परिवार वेन्यू देखने का समय तय कर सकता है।',
    category: 'आतिथ्य',
  },
};

export function getTranslatedFacility(
  id: string,
  language: Language,
): TranslatedFacility | null {
  if (language !== 'hi') return null;
  return FACILITY_COPY_HI[id] ?? null;
}
