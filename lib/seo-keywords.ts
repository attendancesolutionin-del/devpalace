import type { EventThemeKey, PublicSiteBootstrap } from './shared/schemas';

export interface RouteKeywordSet {
  primary: string;
  secondary: string[];
  longTail: string[];
  all: string[];
}

const EVENT_THEME_KEYWORDS: Record<EventThemeKey, { primary: string; secondary: string[]; longTail: string[] }> = {
  wedding: {
    primary: 'wedding venue in Gorakhpur',
    secondary: [
      'marriage hall in Gorakhpur',
      'wedding banquet hall Gorakhpur',
      'wedding lawn Khorabar',
      'wedding venue near Rampur Tiraha',
    ],
    longTail: [
      'wedding venue near me in Gorakhpur',
      'marriage hall near Sanskriti Public School Gorakhpur',
      'AC wedding hall in Gorakhpur for an evening reception',
      'wedding venue with lawn in Gorakhpur',
    ],
  },
  haldi: {
    primary: 'haldi ceremony venue in Gorakhpur',
    secondary: [
      'haldi venue Gorakhpur',
      'daytime haldi function hall Gorakhpur',
      'haldi lawn Khorabar',
    ],
    longTail: [
      'haldi ceremony venue near me in Gorakhpur',
      'haldi function hall near Rampur Tiraha',
      'haldi ceremony hall in Gorakhpur',
      'indoor backup for a haldi ceremony in Gorakhpur',
    ],
  },
  mehndi: {
    primary: 'mehndi ceremony venue in Gorakhpur',
    secondary: [
      'mehndi venue Gorakhpur',
      'mehndi courtyard Khorabar',
      'daytime mehndi hall Gorakhpur',
    ],
    longTail: [
      'mehndi ceremony venue near me in Gorakhpur',
      'mehndi function space near Deoria Road Gorakhpur',
      'mehndi ceremony hall in Gorakhpur',
      'mehndi courtyard with indoor backup in Khorabar',
    ],
  },
  sangeet: {
    primary: 'sangeet night venue in Gorakhpur',
    secondary: [
      'sangeet venue Gorakhpur',
      'sangeet hall Khorabar',
      'music and dance night venue Gorakhpur',
    ],
    longTail: [
      'sangeet night venue near me in Gorakhpur',
      'sangeet function hall near Rampur Tiraha',
      'sangeet night hall in Gorakhpur',
      'family sangeet evening venue in Gorakhpur',
    ],
  },
  birthday: {
    primary: 'birthday party venue in Gorakhpur',
    secondary: [
      'birthday party hall Gorakhpur',
      'kids birthday venue Khorabar',
      'family birthday celebration hall Gorakhpur',
    ],
    longTail: [
      'birthday party venue near me in Gorakhpur',
      'birthday hall near Sanskriti Public School Gorakhpur',
      'birthday party hall in Gorakhpur',
      'mixed-age birthday celebration venue in Gorakhpur',
    ],
  },
  engagement: {
    primary: 'sagayi and engagement venue in Gorakhpur',
    secondary: [
      'engagement ceremony venue in Gorakhpur',
      'ring ceremony venue Khorabar',
      'roka ceremony hall Gorakhpur',
      'engagement hall near Rampur Tiraha',
    ],
    longTail: [
      'engagement venue near me in Gorakhpur',
      'sagayi ceremony hall in Gorakhpur',
      'small ring ceremony venue in Gorakhpur',
      'engagement and family dinner venue Khorabar',
    ],
  },
  anniversary: {
    primary: 'anniversary party venue in Gorakhpur',
    secondary: [
      'anniversary party hall Gorakhpur',
      'marriage anniversary venue Khorabar',
      'silver and golden anniversary hall Gorakhpur',
    ],
    longTail: [
      'anniversary dinner venue near me in Gorakhpur',
      'anniversary celebration hall near Rampur Tiraha',
      'family anniversary party in Gorakhpur',
    ],
  },
  party: {
    primary: 'party hall in Gorakhpur',
    secondary: [
      'kitty party hall Gorakhpur',
      'get-together venue Khorabar',
      'family reunion hall Gorakhpur',
    ],
    longTail: [
      'party hall near me in Gorakhpur',
      'small party venue near Rampur Tiraha',
      'farewell dinner hall in Gorakhpur',
      'kitty party venue in Gorakhpur',
    ],
  },
  reception: {
    primary: 'wedding reception venue in Gorakhpur',
    secondary: ['reception hall Gorakhpur', 'marriage reception lawn Khorabar'],
    longTail: ['reception venue near me in Gorakhpur'],
  },
  'baby-shower': {
    primary: 'baby shower venue in Gorakhpur',
    secondary: [
      'baby shower hall Gorakhpur',
      'godh bharai venue Khorabar',
      'family baby shower celebration hall Gorakhpur',
    ],
    longTail: [
      'baby shower venue near me in Gorakhpur',
      'godh bharai function hall near Rampur Tiraha',
      'daytime baby shower venue with indoor backup in Khorabar',
    ],
  },
  corporate: {
    primary: 'corporate event venue in Gorakhpur',
    secondary: [
      'corporate meeting hall Gorakhpur',
      'conference and seminar venue Khorabar',
      'office party venue Gorakhpur',
    ],
    longTail: [
      'corporate event venue near me in Gorakhpur',
      'seminar hall with projector and parking in Gorakhpur',
      'annual day and award night venue in Khorabar',
    ],
  },
};

const STATIC_KEYWORDS: Record<string, { primary: string; secondary: string[]; longTail: string[] }> = {
  '/': {
    primary: 'banquet hall in Gorakhpur',
    secondary: [
      'banquet hall in Khorabar Gorakhpur',
      'marriage hall in Gorakhpur',
      'wedding venue in Gorakhpur',
      'AC banquet hall in Gorakhpur',
      'open-air lawn venue in Gorakhpur',
      'banquet hall near Rampur Tiraha',
    ],
    longTail: [
      'banquet hall for wedding in Gorakhpur near Sanskriti Public School',
      'banquet hall with lawn in Gorakhpur',
      'AC banquet hall and open-air lawn in Khorabar',
      'banquet hall near me in Gorakhpur',
      'marriage hall in Gorakhpur with parking enquiry',
      'banquet hall for haldi mehndi sangeet in Gorakhpur',
      'wedding season banquet hall Gorakhpur',
    ],
  },
  '/banquet-spaces': {
    primary: 'banquet hall with lawn in Gorakhpur',
    secondary: [
      'AC banquet hall in Gorakhpur',
      'open-air lawn venue in Gorakhpur',
      'banquet spaces in Khorabar Gorakhpur',
      'indoor and outdoor banquet venue Gorakhpur',
    ],
    longTail: [
      'compare AC banquet hall and open-air lawn in Gorakhpur',
      'banquet hall with lawn near Rampur Tiraha Khorabar',
      'banquet venue near Sanskriti Public School Gorakhpur',
    ],
  },
  '/events': {
    primary: 'event venue in Gorakhpur',
    secondary: [
      'wedding and event venue in Gorakhpur',
      'family function hall in Gorakhpur',
      'haldi mehndi sangeet venue Gorakhpur',
      'celebration venue in Khorabar',
    ],
    longTail: [
      'event venue for a full wedding sequence in Gorakhpur',
      'family function venue near Rampur Tiraha',
      'celebration venue near Sanskriti Public School Gorakhpur',
    ],
  },
  '/wedding-venue-in-gorakhpur': {
    primary: 'wedding venue in Gorakhpur',
    secondary: [
      'marriage hall in Gorakhpur',
      'wedding banquet hall Gorakhpur',
      'wedding lawn Khorabar',
      'wedding venue near Rampur Tiraha',
    ],
    longTail: [
      'wedding venue near me in Gorakhpur',
      'marriage hall near Sanskriti Public School Gorakhpur',
      'AC wedding hall in Gorakhpur for an evening reception',
      'wedding venue with lawn in Gorakhpur',
    ],
  },
  '/haldi-ceremony-in-gorakhpur': {
    primary: 'haldi ceremony venue in Gorakhpur',
    secondary: [
      'haldi venue Gorakhpur',
      'daytime haldi function hall Gorakhpur',
      'haldi lawn Khorabar',
    ],
    longTail: [
      'haldi ceremony venue near me in Gorakhpur',
      'haldi function hall near Rampur Tiraha',
      'haldi ceremony hall in Gorakhpur',
      'indoor backup for a haldi ceremony in Gorakhpur',
    ],
  },
  '/mehndi-ceremony-in-gorakhpur': {
    primary: 'mehndi ceremony venue in Gorakhpur',
    secondary: [
      'mehndi venue Gorakhpur',
      'mehndi courtyard Khorabar',
      'daytime mehndi hall Gorakhpur',
    ],
    longTail: [
      'mehndi ceremony venue near me in Gorakhpur',
      'mehndi function space near Deoria Road Gorakhpur',
      'mehndi ceremony hall in Gorakhpur',
      'mehndi courtyard with indoor backup in Khorabar',
    ],
  },
  '/sangeet-night-in-gorakhpur': {
    primary: 'sangeet night venue in Gorakhpur',
    secondary: [
      'sangeet venue Gorakhpur',
      'sangeet hall Khorabar',
      'music and dance night venue Gorakhpur',
    ],
    longTail: [
      'sangeet night venue near me in Gorakhpur',
      'sangeet function hall near Rampur Tiraha',
      'sangeet night hall in Gorakhpur',
      'family sangeet evening venue in Gorakhpur',
    ],
  },
  '/birthday-party-venue-in-gorakhpur': {
    primary: 'birthday party venue in Gorakhpur',
    secondary: [
      'birthday party hall Gorakhpur',
      'kids birthday venue Khorabar',
      'family birthday celebration hall Gorakhpur',
    ],
    longTail: [
      'birthday party venue near me in Gorakhpur',
      'birthday hall near Sanskriti Public School Gorakhpur',
      'birthday party hall in Gorakhpur',
      'mixed-age birthday celebration venue in Gorakhpur',
    ],
  },
  '/gallery': {
    primary: 'banquet hall photos Gorakhpur',
    secondary: [
      'Dev Palace gallery',
      'banquet hall images Khorabar',
      'wedding venue photos Gorakhpur',
    ],
    longTail: [
      'see banquet hall and lawn photos before visiting Gorakhpur',
      'Dev Palace AC hall and open-air lawn pictures',
    ],
  },
  '/facilities': {
    primary: 'banquet hall facilities Gorakhpur',
    secondary: [
      'AC banquet hall amenities Gorakhpur',
      'open-air lawn facilities Khorabar',
      'banquet hall access and parking Gorakhpur',
    ],
    longTail: [
      'what to check in banquet hall facilities in Gorakhpur',
      'venue access near Rampur Tiraha Khorabar',
    ],
  },
  '/about': {
    primary: 'about Dev Palace banquet hall Gorakhpur',
    secondary: [
      'banquet hall in Khorabar since 2005',
      'family banquet venue Gorakhpur',
      'Dev Palace venue management',
    ],
    longTail: [
      'banquet hall in Gorakhpur with owner-led management',
      'venue near Sanskriti Public School with a local history',
    ],
  },
  '/catering': {
    primary: 'catering enquiries banquet hall Gorakhpur',
    secondary: [
      'banquet hall catering policy Gorakhpur',
      'dining arrangements wedding venue Khorabar',
    ],
    longTail: ['how to discuss catering at a banquet hall in Gorakhpur'],
  },
  '/contact': {
    primary: 'contact Dev Palace banquet hall Gorakhpur',
    secondary: [
      'banquet hall phone number Gorakhpur',
      'Dev Palace Khorabar address',
      'banquet hall near Sanskriti Public School',
    ],
    longTail: [
      'how to reach Dev Palace Rampur Tiraha Khorabar',
      'banquet hall directions near Deoria Road Gorakhpur',
      'Dev Palace contact number 099-368-93530',
      'banquet hall address in Gorakhpur for the baraat driver',
    ],
  },
  '/book-now': {
    primary: 'banquet hall booking in Gorakhpur',
    secondary: [
      'book banquet hall Gorakhpur',
      'wedding venue enquiry Gorakhpur',
      'date availability banquet hall Khorabar',
    ],
    longTail: [
      'how to enquire about a banquet hall date in Gorakhpur',
      'send a wedding venue enquiry near Rampur Tiraha',
      'wedding and reception date availability in Khorabar',
      'haldi mehndi sangeet date enquiry Gorakhpur',
    ],
  },
  '/blog': {
    primary: 'banquet hall planning blog Gorakhpur',
    secondary: [
      'wedding venue guide Gorakhpur',
      'celebration planning tips Khorabar',
    ],
    longTail: [
      'practical venue guidance for Gorakhpur families',
      'banquet hall walkthrough questions to ask',
      'marriage hall vs banquet hall in Gorakhpur',
      'how to plan a wedding week in Gorakhpur',
    ],
  },
  '/banquet-hall-in-khorabar-gorakhpur': {
    primary: 'banquet hall in Khorabar Gorakhpur',
    secondary: [
      'banquet hall near Rampur Tiraha',
      'banquet hall near Sanskriti Public School Gorakhpur',
      'marriage hall Khorabar',
      'banquet hall on Deoria Road Gorakhpur',
      'AC banquet hall Khorabar',
    ],
    longTail: [
      'banquet hall near me in Khorabar Gorakhpur',
      'marriage hall near Rampur Tiraha',
      'wedding venue near Engineering College Gorakhpur',
      'how to reach Dev Palace Khorabar from Gorakhpur city',
    ],
  },
  '/privacy-policy': {
    primary: 'Dev Palace privacy policy',
    secondary: ['banquet hall website privacy policy Gorakhpur'],
    longTail: [
      'how Dev Palace uses banquet enquiry details',
      'wedding venue privacy policy Gorakhpur',
      'banquet hall enquiry data policy Khorabar',
    ],
  },
  '/terms-and-conditions': {
    primary: 'Dev Palace terms and conditions',
    secondary: ['banquet hall website terms Gorakhpur'],
    longTail: [
      'banquet hall booking terms Gorakhpur',
      'wedding venue enquiry terms Khorabar',
      'Dev Palace venue visit conditions',
    ],
  },
};

function normalizePath(pathname: string): string {
  if (!pathname) return '/';
  const withoutQuery = pathname.split('?')[0].split('#')[0];
  if (withoutQuery.length > 1) return withoutQuery.replace(/\/+$/, '');
  return withoutQuery || '/';
}

function dedupe(items: string[], limit = 12): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const cleaned = item.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= limit) break;
  }
  return out;
}

function withAll(set: { primary: string; secondary: string[]; longTail: string[] }): RouteKeywordSet {
  return {
    ...set,
    all: dedupe([set.primary, ...set.secondary, ...set.longTail]),
  };
}

export function resolveRouteKeywords(pathname: string, data: PublicSiteBootstrap): RouteKeywordSet {
  const path = normalizePath(pathname);
  const staticSet = STATIC_KEYWORDS[path];
  if (staticSet) return withAll(staticSet);

  const dedicatedEvent = data.events.find((e) => e.dedicatedPath === path);
  if (dedicatedEvent?.seoKeywords?.length) {
    return withAll({
      primary: dedicatedEvent.seoKeywords[0],
      secondary: dedicatedEvent.seoKeywords.slice(1, 4),
      longTail: [
        ...dedicatedEvent.seoKeywords.slice(4),
        `${dedicatedEvent.title} near Rampur Tiraha, Khorabar`,
      ],
    });
  }

  if (path.startsWith('/banquet-spaces/')) {
    const slug = path.slice('/banquet-spaces/'.length);
    const space = data.spaces.find((s) => s.slug === slug);
    if (space) {
      const categoryKeyword =
        space.category === 'ac-hall' ? 'AC banquet hall Gorakhpur' : 'open-air lawn venue Gorakhpur';
      return withAll({
        primary: `${space.name} Gorakhpur`,
        secondary: [categoryKeyword, 'banquet hall in Khorabar Gorakhpur'],
        longTail: [
          `book ${space.name.toLowerCase()} at Dev Palace Khorabar`,
          `${space.name} near Rampur Tiraha Gorakhpur`,
        ],
      });
    }
  }

  if (path.startsWith('/blog/')) {
    const slug = path.slice('/blog/'.length);
    const post = data.blogs.find((b) => b.slug === slug);
    if (post) {
      return withAll({
        primary: post.title,
        secondary: [`${post.category} Gorakhpur`, 'Dev Palace journal'],
        longTail: ['banquet hall guidance for Gorakhpur families', 'wedding and venue planning tips'],
      });
    }
  }

  if (path.startsWith('/events/')) {
    const slug = path.slice('/events/'.length);
    const event = data.events.find((e) => e.slug === slug);
    const themeKey = event?.themeKey;
    if (themeKey && EVENT_THEME_KEYWORDS[themeKey]) {
      return withAll(EVENT_THEME_KEYWORDS[themeKey]);
    }
    if (event) {
      return withAll({
        primary: `${event.title} Gorakhpur`,
        secondary: ['event venue Khorabar', 'Dev Palace banquet hall'],
        longTail: [`${event.title.toLowerCase()} near Rampur Tiraha`],
      });
    }
  }

  return withAll({
    primary: `DEV PALACE banquet hall ${data.business.city}`,
    secondary: [
      `banquet hall in ${data.business.city}`,
      `wedding venue in ${data.business.city}`,
    ],
    longTail: [`venue near ${data.business.landmark || data.business.city}`],
  });
}

const EVENT_THEME_KEYWORDS_HI: Record<
  EventThemeKey,
  { primary: string; secondary: string[]; longTail: string[] }
> = {
  wedding: {
    primary: 'गोरखपुर में शादी का वेन्यू',
    secondary: [
      'गोरखपुर में मैरिज हॉल',
      'खोराबर में विवाह लॉन',
      'रामपुर तिराहा के पास शादी हॉल',
      'एसी वेडिंग बैंक्वेट हॉल गोरखपुर',
    ],
    longTail: [
      'गोरखपुर में शादी और रिसेप्शन के लिए बैंक्वेट हॉल',
      'खोराबर गोरखपुर में बारात और फेरों का वेन्यू',
      'देवरिया रोड गोरखपुर के पास विवाह स्थल',
    ],
  },
  haldi: {
    primary: 'गोरखपुर में हल्दी समारोह वेन्यू',
    secondary: [
      'खोराबर में हल्दी कार्यक्रम हॉल',
      'हल्दी के लिए खुला लॉन गोरखपुर',
      'दिन के हल्दी समारोह का वेन्यू',
    ],
    longTail: [
      'गोरखपुर में हल्दी की रस्म के लिए जगह',
      'बारिश बैकअप के साथ हल्दी वेन्यू खोराबर',
    ],
  },
  mehndi: {
    primary: 'गोरखपुर में मेहंदी समारोह वेन्यू',
    secondary: [
      'खोराबर में मेहंदी कार्यक्रम स्थल',
      'मेहंदी के लिए लॉन और हॉल गोरखपुर',
    ],
    longTail: [
      'गोरखपुर में मेहंदी की महफ़िल के लिए वेन्यू',
      'रामपुर तिराहा के पास मेहंदी समारोह हॉल',
    ],
  },
  sangeet: {
    primary: 'गोरखपुर में संगीत नाइट वेन्यू',
    secondary: [
      'खोराबर में संगीत समारोह हॉल',
      'लेडीज़ संगीत वेन्यू गोरखपुर',
      'संगीत और डांस नाइट बैंक्वेट हॉल',
    ],
    longTail: [
      'गोरखपुर में स्टेज और साउंड के साथ संगीत हॉल',
      'पारिवारिक संगीत संध्या के लिए वेन्यू खोराबर',
    ],
  },
  birthday: {
    primary: 'गोरखपुर में जन्मदिन पार्टी वेन्यू',
    secondary: [
      'खोराबर में बर्थडे पार्टी हॉल',
      'पारिवारिक जन्मदिन समारोह स्थल गोरखपुर',
    ],
    longTail: [
      'गोरखपुर में बच्चों और परिवार के लिए बर्थडे हॉल',
      'रामपुर तिराहा के पास जन्मदिन पार्टी लॉन',
    ],
  },
  engagement: {
    primary: 'गोरखपुर में सगाई समारोह वेन्यू',
    secondary: [
      'खोराबर में रिंग सेरेमनी हॉल',
      'सगाई के लिए एसी बैंक्वेट हॉल',
      'रोका कार्यक्रम हॉल गोरखपुर',
    ],
    longTail: [
      'गोरखपुर में सगाई और रोका कार्यक्रम की जगह',
      'रामपुर तिराहा के पास सगाई हॉल',
    ],
  },
  anniversary: {
    primary: 'गोरखपुर में वर्षगाँठ समारोह वेन्यू',
    secondary: [
      'खोराबर में एनिवर्सरी पार्टी हॉल',
      'पारिवारिक डिनर वेन्यू गोरखपुर',
      'रजत और स्वर्ण वर्षगाँठ हॉल',
    ],
    longTail: [
      'गोरखपुर में शादी की सालगिरह मनाने का बैंक्वेट हॉल',
      'रामपुर तिराहा के पास वर्षगाँठ पार्टी वेन्यू',
    ],
  },
  party: {
    primary: 'गोरखपुर में पार्टी हॉल',
    secondary: [
      'खोराबर में किटी पार्टी हॉल',
      'पारिवारिक मिलन वेन्यू गोरखपुर',
      'रियूनियन डिनर हॉल गोरखपुर',
    ],
    longTail: [
      'गोरखपुर में पार्टी हॉल पास में',
      'रामपुर तिराहा के पास छोटी पार्टी वेन्यू',
    ],
  },
  reception: {
    primary: 'गोरखपुर में वेडिंग रिसेप्शन वेन्यू',
    secondary: ['खोराबर में स्वागत समारोह हॉल', 'रिसेप्शन लॉन गोरखपुर'],
    longTail: ['गोरखपुर में शाम के रिसेप्शन के लिए एसी हॉल और लॉन'],
  },
  'baby-shower': {
    primary: 'गोरखपुर में गोद भराई वेन्यू',
    secondary: ['खोराबर में शिशु स्वागत समारोह हॉल', 'पारिवारिक गोद भराई स्थल'],
    longTail: ['गोरखपुर में दिन के गोद भराई कार्यक्रम के लिए एसी हॉल'],
  },
  corporate: {
    primary: 'गोरखपुर में कॉर्पोरेट इवेंट वेन्यू',
    secondary: ['खोराबर में मीटिंग और सेमिनार हॉल', 'कॉन्फ्रेंस हॉल गोरखपुर'],
    longTail: ['गोरखपुर में कंपनी के वार्षिक कार्यक्रम और डिनर का वेन्यू'],
  },
};

const STATIC_KEYWORDS_HI: Record<
  string,
  { primary: string; secondary: string[]; longTail: string[] }
> = {
  '/': {
    primary: 'गोरखपुर में बैंक्वेट हॉल',
    secondary: [
      'देव पैलेस खोराबर गोरखपुर',
      'गोरखपुर में मैरिज हॉल',
      'खोराबर में शादी का लॉन',
      'एसी बैंक्वेट हॉल गोरखपुर',
    ],
    longTail: [
      'रामपुर तिराहा खोराबर गोरखपुर में बैंक्वेट हॉल',
      'संस्कृति पब्लिक स्कूल के पास मैरिज लॉन गोरखपुर',
      'शादी हल्दी मेहंदी संगीत के लिए वेन्यू गोरखपुर',
    ],
  },
  '/banquet-spaces': {
    primary: 'गोरखपुर में एसी बैंक्वेट हॉल और खुला लॉन',
    secondary: [
      'देव पैलेस के समारोह स्पेस',
      'खोराबर में इनडोर एसी हॉल',
      'गोरखपुर में ओपन-एयर सेलिब्रेशन लॉन',
    ],
    longTail: ['गोरखपुर में शादी के लिए हॉल और लॉन दोनों वाला वेन्यू'],
  },
  '/events': {
    primary: 'गोरखपुर में विवाह और पारिवारिक उत्सव वेन्यू',
    secondary: [
      'शादी हल्दी मेहंदी संगीत वेन्यू गोरखपुर',
      'देव पैलेस उत्सव स्थल खोराबर',
    ],
    longTail: ['गोरखपुर में एक ही परिसर में शादी की सभी रस्मों का वेन्यू'],
  },
  '/banquet-hall-in-khorabar-gorakhpur': {
    primary: 'खोराबर गोरखपुर में बैंक्वेट हॉल',
    secondary: [
      'रामपुर तिराहा खोराबर मैरिज हॉल',
      'देवरिया रोड गोरखपुर वेडिंग वेन्यू',
      'देव पैलेस खोराबर',
    ],
    longTail: [
      'संस्कृति पब्लिक स्कूल और इंजीनियरिंग कॉलेज के पास बैंक्वेट हॉल',
      'खोराबर गोरखपुर में शादी और पार्टी के लिए वेन्यू',
    ],
  },
  '/gallery': {
    primary: 'देव पैलेस फ़ोटो गैलरी गोरखपुर',
    secondary: ['बैंक्वेट हॉल की तस्वीरें खोराबर', 'विवाह मंडप और लॉन की झलक'],
    longTail: ['गोरखपुर में एसी बैंक्वेट हॉल और खुले लॉन का दृश्य'],
  },
  '/facilities': {
    primary: 'देव पैलेस वेन्यू सुविधाएँ गोरखपुर',
    secondary: ['एसी हॉल और लॉन सुविधाएँ खोराबर', 'बैंक्वेट हॉल पार्किंग और पहुँच'],
    longTail: ['खोराबर गोरखपुर में विवाह वेन्यू की व्यवस्था और जानकारी'],
  },
  '/catering': {
    primary: 'गोरखपुर में बैंक्वेट हॉल कैटरिंग पूछताछ',
    secondary: ['शादी के खाने की व्यवस्था देव पैलेस', 'शुद्ध शाकाहारी कैटरिंग खोराबर'],
    longTail: ['देव पैलेस गोरखपुर में विवाह और समारोह के भोज की जानकारी'],
  },
  '/about': {
    primary: 'देव पैलेस बैंक्वेट हॉल के बारे में',
    secondary: ['2005 से खोराबर गोरखपुर में वेन्यू', 'देव पैलेस की कहानी'],
    longTail: ['गोरखपुर का अनुभवी पारिवारिक विवाह और उत्सव स्थल'],
  },
  '/contact': {
    primary: 'देव पैलेस संपर्क और पता खोराबर गोरखपुर',
    secondary: ['देव पैलेस फ़ोन नंबर', 'रामपुर तिराहा खोराबर रास्ता'],
    longTail: ['गोरखपुर में देव पैलेस बैंक्वेट हॉल का पता और मैप लोकेशन'],
  },
  '/book-now': {
    primary: 'देव पैलेस बैंक्वेट हॉल बुकिंग पूछताछ',
    secondary: ['गोरखपुर में शादी की तारीख पूछें', 'खोराबर वेन्यू विज़िट बुक करें'],
    longTail: ['देव पैलेस गोरखपुर में उपलब्ध तारीख और पूछताछ फ़ॉर्म'],
  },
  '/blog': {
    primary: 'देव पैलेस जर्नल गोरखपुर',
    secondary: ['शादी की तैयारी गाइड हिंदी में', 'गोरखपुर वेन्यू प्लानिंग टिप्स'],
    longTail: ['खोराबर गोरखपुर में विवाह और समारोह आयोजन की व्यावहारिक सलाह'],
  },
};

export function resolveHindiRouteKeywords(
  pathname: string,
  data: PublicSiteBootstrap,
): RouteKeywordSet {
  const path = normalizePath(pathname);
  const staticSet = STATIC_KEYWORDS_HI[path];
  if (staticSet) return withAll(staticSet);

  if (path.startsWith('/banquet-spaces/')) {
    const slug = path.slice('/banquet-spaces/'.length);
    const space = data.spaces.find((s) => s.slug === slug);
    if (space) {
      const isAcHall = space.category === 'ac-hall';
      return withAll({
        primary: isAcHall
          ? 'गोरखपुर में एसी बैंक्वेट हॉल'
          : 'गोरखपुर में खुला सेलिब्रेशन लॉन',
        secondary: [
          'देव पैलेस खोराबर गोरखपुर',
          isAcHall ? 'वातानुकूलित विवाह हॉल खोराबर' : 'शादी के लिए खुला लॉन खोराबर',
        ],
        longTail: ['रामपुर तिराहा खोराबर के पास समारोह स्पेस'],
      });
    }
  }

  if (path.startsWith('/blog/')) {
    return withAll({
      primary: 'गोरखपुर विवाह एवं उत्सव गाइड',
      secondary: ['देव पैलेस जर्नल', 'बैंक्वेट हॉल प्लानिंग हिंदी'],
      longTail: ['खोराबर गोरखपुर में शादी और रस्मों की तैयारी के सुझाव'],
    });
  }

  if (path.startsWith('/events/')) {
    const slug = path.slice('/events/'.length);
    const event = data.events.find((e) => e.slug === slug);
    const themeKey = event?.themeKey;
    if (themeKey && EVENT_THEME_KEYWORDS_HI[themeKey]) {
      return withAll(EVENT_THEME_KEYWORDS_HI[themeKey]);
    }
  }

  const dedicatedEventHi = data.events.find((e) => e.dedicatedPath === path);
  if (dedicatedEventHi && EVENT_THEME_KEYWORDS_HI[dedicatedEventHi.themeKey]) {
    return withAll(EVENT_THEME_KEYWORDS_HI[dedicatedEventHi.themeKey]);
  }

  return withAll({
    primary: 'देव पैलेस बैंक्वेट हॉल गोरखपुर',
    secondary: ['गोरखपुर में मैरिज हॉल', 'खोराबर में शादी का वेन्यू'],
    longTail: ['रामपुर तिराहा खोराबर गोरखपुर में पारिवारिक उत्सव स्थल'],
  });
}
