import { resolveBlogPost } from './blog-hi';
import { getTranslatedSpace } from './spaces-hi';
import type { EventThemeKey, PublicSiteBootstrap } from './shared/schemas';

type LocalizedSeo = { title: string; description: string };

const STATIC_ROUTE_SEO_HI: Record<string, LocalizedSeo> = {
  '/': {
    title: 'गोरखपुर में बैंक्वेट हॉल | देव पैलेस, खोराबर',
    description:
      'गोरखपुर में देव पैलेस, खोराबर: शादी, मैरिज सीरेमनी, हल्दी, मेहंदी, संगीत और जन्मदिन के लिए एसी बैंक्वेट हॉल और खुला लॉन। 2005 से; तारीख की उपलब्धता पूछें।',
  },
  '/about': {
    title: 'देव पैलेस के बारे में | 2005 से खोराबर, गोरखपुर',
    description:
      '2005 से खोराबर, गोरखपुर में परिवारों की शादियों और उत्सवों की मेज़बानी कर रहे देव पैलेस की कहानी, टीम और मेज़बानी का तरीका जानें।',
  },
  '/banquet-spaces': {
    title: 'गोरखपुर में एसी बैंक्वेट हॉल और खुला लॉन | देव पैलेस',
    description:
      'गोरखपुर में एसी बैंक्वेट हॉल और खुला लॉन, देव पैलेस खोराबर। शादी, रिसेप्शन, हल्दी, मेहंदी और संगीत के लिए दोनों सेटिंग की तुलना करें।',
  },
  '/events': {
    title: 'गोरखपुर में इवेंट वेन्यू | शादी और पारिवारिक कार्यक्रम',
    description:
      'गोरखपुर में शादी, हल्दी, मेहंदी, संगीत, जन्मदिन और पारिवारिक कार्यक्रमों के लिए देव पैलेस, खोराबर के उत्सव स्पेस और योजना की जानकारी देखें।',
  },
  '/gallery': {
    title: 'देव पैलेस फ़ोटो गैलरी | बैंक्वेट हॉल और लॉन, गोरखपुर',
    description:
      'देव पैलेस के एसी बैंक्वेट हॉल, खुले लॉन और शादी-समारोह सजावट की उदाहरण तस्वीरें देखें। असली वेन्यू तस्वीरों की पुष्टि टीम से करें।',
  },
  '/facilities': {
    title: 'वेन्यू सुविधाएँ | देव पैलेस बैंक्वेट हॉल, खोराबर',
    description:
      'एसी हॉल, खुले लॉन, वेन्यू वॉकथ्रू और पहुँच से जुड़ी जानकारी — देव पैलेस, रामपुर तिराहा, खोराबर, गोरखपुर।',
  },
  '/contact': {
    title: 'संपर्क और पता | देव पैलेस, खोराबर गोरखपुर',
    description:
      'देव पैलेस का पता, रामपुर तिराहा खोराबर से रास्ता, फ़ोन 099-368-93530 और वेन्यू विज़िट की जानकारी।',
  },
  '/book-now': {
    title: 'बैंक्वेट हॉल पूछताछ | देव पैलेस, खोराबर गोरखपुर',
    description:
      'अपनी पसंदीदा तारीख, अवसर और मेहमानों की संख्या भेजें। देव पैलेस टीम उपलब्धता की पुष्टि के लिए सीधे संपर्क करेगी।',
  },
  '/catering': {
    title: 'गोरखपुर में कैटरिंग पूछताछ | देव पैलेस',
    description:
      'समारोह के लिए खानपान की शैली और व्यवस्था पर देव पैलेस टीम से सीधी बात करें; वेबसाइट पर कोई तय पैकेज या दर नहीं दी गई है।',
  },
  '/blog': {
    title: 'देव पैलेस जर्नल | विवाह और उत्सव की योजना, गोरखपुर',
    description:
      'गोरखपुर में शादी, हल्दी, मेहंदी और पारिवारिक समारोह की योजना के लिए व्यावहारिक चेकलिस्ट, वेन्यू मार्गदर्शन और स्थानीय जानकारी।',
  },
  '/privacy-policy': {
    title: 'गोपनीयता नीति | देव पैलेस बैंक्वेट हॉल',
    description:
      'देव पैलेस वेबसाइट पर पूछताछ फ़ॉर्म से मिली जानकारी हम कैसे उपयोग, सुरक्षित और प्रबंधित करते हैं, यह पढ़ें।',
  },
  '/terms-and-conditions': {
    title: 'नियम और शर्तें | देव पैलेस बैंक्वेट हॉल',
    description:
      'देव पैलेस वेबसाइट, पूछताछ और बुकिंग-संबंधी जानकारी के उपयोग की शर्तें पढ़ें।',
  },
  '/thank-you': {
    title: 'पूछताछ प्राप्त हुई | देव पैलेस, खोराबर गोरखपुर',
    description:
      'आपकी पूछताछ देव पैलेस टीम को मिल गई है। तारीख की उपलब्धता और वेन्यू विज़िट के लिए टीम आपसे संपर्क करेगी।',
  },
  '/banquet-hall-in-khorabar-gorakhpur': {
    title: 'खोराबर, गोरखपुर में बैंक्वेट हॉल | देव पैलेस',
    description:
      'रामपुर तिराहा, खोराबर में संस्कृति पब्लिक स्कूल के पास स्थित देव पैलेस तक पहुँचने का रास्ता, वेन्यू विज़िट और शादी की योजना की जानकारी।',
  },
};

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

const EVENT_PATH_THEME: Record<string, EventThemeKey> = {
  '/wedding-venue-in-gorakhpur': 'wedding',
  '/haldi-ceremony-in-gorakhpur': 'haldi',
  '/mehndi-ceremony-in-gorakhpur': 'mehndi',
  '/sangeet-night-in-gorakhpur': 'sangeet',
  '/birthday-party-venue-in-gorakhpur': 'birthday',
  '/anniversary-party-venue-in-gorakhpur': 'anniversary',
  '/sagayi-engagement-venue-in-gorakhpur': 'engagement',
  '/party-hall-in-gorakhpur': 'party',
};

function eventSeo(themeKey: EventThemeKey): LocalizedSeo {
  const label = EVENT_LABELS_HI[themeKey];
  return {
    title: `${label} वेन्यू, खोराबर गोरखपुर | देव पैलेस`,
    description: `${label} के लिए खोराबर, रामपुर तिराहा, गोरखपुर में एयर-कंडीशन्ड हॉल, खुला लॉन और परिवार-केंद्रित मेज़बानी। तारीख की उपलब्धता पूछें।`,
  };
}

export function resolveHindiRouteSeo(
  pathname: string,
  data: PublicSiteBootstrap,
): LocalizedSeo | null {
  const clean = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  const staticSeo = STATIC_ROUTE_SEO_HI[clean];
  if (staticSeo) return staticSeo;

  const eventTheme = EVENT_PATH_THEME[clean];
  if (eventTheme) return eventSeo(eventTheme);

  if (clean.startsWith('/events/')) {
    const slug = clean.slice('/events/'.length);
    if (slug.includes('haldi')) return eventSeo('haldi');
    if (slug.includes('mehndi')) return eventSeo('mehndi');
    if (slug.includes('sangeet')) return eventSeo('sangeet');
    if (slug.includes('birthday')) return eventSeo('birthday');
    if (slug.includes('engagement')) return eventSeo('engagement');
    if (slug.includes('anniversary')) return eventSeo('anniversary');
    if (slug.includes('reception')) return eventSeo('reception');
    if (slug.includes('corporate')) return eventSeo('corporate');
    if (slug.includes('baby-shower')) return eventSeo('baby-shower');
    if (slug.includes('wedding')) return eventSeo('wedding');
  }

  if (clean.startsWith('/banquet-spaces/')) {
    const slug = clean.slice('/banquet-spaces/'.length);
    const space = data.spaces.find((item) => item.slug === slug);
    const translated = space ? getTranslatedSpace(space.id, 'hi') : null;
    if (space && translated) {
      const isAcHall = space.category === 'ac-hall';
      return {
        title: isAcHall
          ? 'गोरखपुर में एसी बैंक्वेट हॉल | देव पैलेस, खोराबर'
          : 'गोरखपुर में खुला लॉन वेन्यू | देव पैलेस, खोराबर',
        description: `${translated.name} — ${translated.tagline}। रामपुर तिराहा, खोराबर, गोरखपुर में तारीख की उपलब्धता के लिए पूछताछ करें।`,
      };
    }
  }

  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length);
    const post = data.blogs.find((item) => item.slug === slug);
    if (post) {
      const translated = resolveBlogPost(post, 'hi');
      const withBrand = `${translated.title} | देव पैलेस`;
      return {
        title: withBrand.length <= 60 ? withBrand : translated.title,
        description: translated.excerpt,
      };
    }
  }

  return null;
}

export const HOME_FAQS_HI: ReadonlyArray<{
  id: string;
  question: string;
  answer: string;
}> = [
  {
    id: 'faq-booking',
    question: 'क्या वेबसाइट पर ऑनलाइन फ़ॉर्म भरने से देव पैलेस में बुकिंग पक्की हो जाती है?',
    answer:
      'नहीं। वेबसाइट पर फ़ॉर्म भरने से देव पैलेस टीम को केवल आपकी पूछताछ मिलती है। तारीख की उपलब्धता, उपयुक्त स्पेस और बुकिंग की पुष्टि प्रबंधन से सीधी बातचीत के बाद ही होती है।',
  },
  {
    id: 'faq-location',
    question: 'खोराबर, गोरखपुर में देव पैलेस कहाँ स्थित है?',
    answer:
      'देव पैलेस संस्कृति पब्लिक स्कूल एवं इंजीनियरिंग कॉलेज के पास, रामपुर तिराहा, खोराबर, गोरखपुर, उत्तर प्रदेश में स्थित है। आने से पहले आप 099-368-93530 पर कॉल कर सकते हैं या वेबसाइट पर दिए गए गूगल मैप्स लिंक से रास्ता देख सकते हैं।',
  },
  {
    id: 'faq-khorabar-directions',
    question: 'बाहर से आने वाले मेहमानों और बारात के लिए रामपुर तिराहा, खोराबर पहुँचना कितना आसान है?',
    answer:
      'देवरिया रोड / इंजीनियरिंग कॉलेज मार्ग पर रामपुर तिराहा, संस्कृति पब्लिक स्कूल के पास होने के कारण बाहर से आने वाले रिश्तेदारों और बारात के लिए यह स्थान आसानी से पहचाना और पहुँचा जा सकता है।',
  },
  {
    id: 'faq-heritage-events',
    question: 'देव पैलेस कब से शादियों और पारिवारिक समारोहों की मेज़बानी कर रहा है?',
    answer:
      'सन् 2005 में स्थापित देव पैलेस लगभग दो दशकों से खोराबर और गोरखपुर के परिवारों के लिए विवाह, रिसेप्शन, हल्दी, मेहंदी, संगीत और जन्मदिन जैसे उत्सवों की मेज़बानी कर रहा है।',
  },
  {
    id: 'faq-functions',
    question: 'देव पैलेस में शादी, हल्दी, मेहंदी, संगीत या जन्मदिन — कौन-कौन से कार्यक्रम हो सकते हैं?',
    answer:
      'ये सभी। देव पैलेस खोराबर में विवाह एवं मैरिज सीरेमनी, रिसेप्शन, सगाई, हल्दी, मेहंदी, संगीत नाइट, जन्मदिन, वर्षगाँठ और पारिवारिक मिलन की मेज़बानी करता है। अपने कार्यक्रम बताइए, टीम बताएगी कि आपकी तारीखों के लिए एसी हॉल, खुला लॉन या दोनों का संयोजन उपयुक्त है।',
  },
  {
    id: 'faq-spaces',
    question: 'एसी बैंक्वेट हॉल और खुले लॉन में क्या अंतर है?',
    answer:
      'वातानुकूलित बैंक्वेट हॉल पूरे वर्ष आराम देता है और रिसेप्शन, स्टेज कार्यक्रम, भोजन तथा देर रात के फेरों के लिए उपयुक्त है। खुला सेलिब्रेशन लॉन बारात आगमन, दिन की हल्दी और मेहंदी को खुली जगह देता है। दोनों को वेन्यू विज़िट में देखकर ही अंतिम चुनाव करें।',
  },
  {
    id: 'faq-season',
    question: 'गोरखपुर में गर्मी की शादी के लिए एसी हॉल चुनें या खुला लॉन?',
    answer:
      'गर्मी में बुज़ुर्गों की बैठक, लंबे भोजन और देर रात की रस्मों के लिए एसी हॉल अधिक सुविधाजनक रहता है, जबकि ठंडे घंटों में बारात आगमन और तस्वीरों के लिए लॉन का उपयोग हो सकता है। टीम आपकी तारीख, समय और मेहमानों की संख्या देखकर सही संयोजन बताती है।',
  },
  {
    id: 'faq-hall-lawn',
    question: 'क्या एक ही समारोह में एसी हॉल और लॉन दोनों उपयोग किए जा सकते हैं?',
    answer:
      'कई परिवार बारात आगमन, तस्वीरों या फेरों के लिए लॉन और भोजन या देर रात की रस्मों के लिए एसी हॉल चुनते हैं। अपनी रस्मों का क्रम और अनुमानित मेहमान संख्या बताइए; टीम आपकी तारीख के लिए इस संयोजन की उपलब्धता की पुष्टि करेगी।',
  },
  {
    id: 'faq-advance',
    question: 'गोरखपुर में शादी की तारीख के लिए कितने पहले पूछताछ करनी चाहिए?',
    answer:
      'जैसे ही परिवार के पास दो-तीन संभावित तारीखें हों, पूछताछ शुरू कर दें — खासकर शादी और संगीत के सीज़न की शामों के लिए। जल्दी पूछताछ से हॉल और लॉन देखने, भोजन के प्रवाह की योजना और प्रबंधन के साथ व्यवस्थाएँ पक्की करने का समय मिलता है; वेबसाइट फ़ॉर्म अकेले तारीख रोक नहीं लेता।',
  },
  {
    id: 'faq-services',
    question: 'क्या सजावट, कैटरिंग या शुल्क के पैकेज ऑनलाइन दिखाए गए हैं?',
    answer:
      'चूँकि हर पारिवारिक समारोह की ज़रूरतें, रस्में और मेहमानों की संख्या अलग होती है, सजावट, खानपान, मेहमान क्षमता और शुल्क की बातें वेबसाइट पर तय पैकेज के रूप में देने के बजाय पूछताछ और वेन्यू विज़िट के दौरान सीधे तय की जाती हैं। तारीख पक्की करने से पहले सब कुछ लिखित में लें।',
  },
];
