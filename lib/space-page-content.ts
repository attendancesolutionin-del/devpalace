import type { Language } from './language';

export interface SpaceGuidePoint {
  title: string;
  body: string;
}

export interface SpaceGuideSection {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  points: SpaceGuidePoint[];
}

export interface SpaceGuideFaq {
  question: string;
  answer: string;
}

export interface SpaceGuide {
  eyebrow: string;
  heading: string;
  lead: string;
  sections: SpaceGuideSection[];
  faqs: SpaceGuideFaq[];
  ctaHeading: string;
  ctaBody: string;
  note: string;
}

type SpaceGuideSlug = 'ac-banquet-hall' | 'open-air-lawn';

const SPACE_GUIDES: Record<SpaceGuideSlug, Record<Language, SpaceGuide>> = {
  'ac-banquet-hall': {
    en: {
      eyebrow: 'PLANNING NOTES',
      heading: 'Using the air-conditioned hall with confidence',
      lead: 'The indoor hall is the weather-independent part of Dev Palace. These notes help you ask better questions before you lock a date.',
      sections: [
        {
          eyebrow: 'BEST FIT',
          heading: 'When the indoor hall is the right choice',
          paragraphs: [
            'The air-conditioned hall keeps the celebration indoors from start to finish. For families planning a reception, engagement, milestone dinner or a formal ceremony in Gorakhpur’s summer heat or winter chill, that means the weather stays outside the room while elders, children and guests move through the function at an easier pace.',
            'It is also the calmer option when your guest list includes several generations or when you want a seated, structured programme rather than a flowing outdoor gathering. The trade-off is simple: you exchange open-air atmosphere for predictable indoor comfort.',
          ],
          points: [
            {
              title: 'Choose it for',
              body: 'Receptions, engagements, milestone dinners and formal family functions where climate control matters.',
            },
            {
              title: 'Ask before you decide',
              body: 'How the hall is laid out for your guest count, where the focal area sits and how entry and exit are managed.',
            },
            {
              title: 'Confirm in person',
              body: 'Air-conditioning timings, permitted décor and any venue-specific conditions for your chosen date.',
            },
          ],
        },
        {
          eyebrow: 'WALKTHROUGH',
          heading: 'What to look at during your hall visit',
          paragraphs: [
            'A date enquiry is followed by an in-person walkthrough when the space is free. Walk the room the way your guests will: from the entrance to the focal area, past the seating rows and toward the buffet or dining zone. Ask the team to explain how the room changes for a ceremony versus a reception.',
            'Bring your rough guest count and two or three date options. The venue team can then explain what is realistic for the hall instead of relying on website estimates. Capacity, pricing, menus and décor permissions are confirmed directly by management, not from general listing data.',
          ],
          points: [
            {
              title: 'Sightlines',
              body: 'Check that the focal area and ceremony remain visible from the seating you are considering.',
            },
            {
              title: 'Movement',
              body: 'Walk the guest route between entry, seating and dining so you can spot bottlenecks before the event.',
            },
            {
              title: 'Written confirmation',
              body: 'Ask for dates, timings, inclusions and conditions in writing rather than relying on a verbal estimate.',
            },
          ],
        },
      ],
      faqs: [
        {
          question: 'Is the air-conditioned banquet hall suitable for a summer wedding in Gorakhpur?',
          answer: 'The hall is the indoor, air-conditioned option at Dev Palace, so it reduces reliance on outdoor weather. Confirm air-conditioning timings, seating layout and date availability directly with the venue team, because those details depend on your function.',
        },
        {
          question: 'Can we see the hall before paying a booking amount?',
          answer: 'Yes — when the hall is free, the team arranges an in-person walkthrough after your date enquiry. Ask for the layout that matches your event so you are comparing the room in its real configuration.',
        },
        {
          question: 'Does the hall booking include décor and catering?',
          answer: 'Décor, catering and other arrangements are discussed directly with management. The website does not publish fixed packages, so confirm inclusions and permissions in writing before you commit.',
        },
      ],
      ctaHeading: 'Planning an indoor celebration?',
      ctaBody: 'Share your preferred date and approximate guest count; the team will confirm availability and arrange a walkthrough.',
      note: 'Capacity, pricing and inclusions are confirmed by the venue team for your specific date.',
    },
    hi: {
      eyebrow: 'प्लानिंग नोट्स',
      heading: 'एयर-कंडीशन्ड हॉल को भरोसे से चुनें',
      lead: 'इनडोर हॉल देव पैलेस का मौसम-स्वतंत्र हिस्सा है। नीचे दिए सवाल आपको तारीख पक्की करने से पहले सही जानकारी लेने में मदद करेंगे।',
      sections: [
        {
          eyebrow: 'सही चुनाव',
          heading: 'इनडोर हॉल कब सही चुनाव है',
          paragraphs: [
            'एयर-कंडीशन्ड हॉल में समारोह शुरू से आखिर तक अंदर रहता है। गोरखपुर की गर्मी हो या सर्दी की शाम, रिसेप्शन, सगाई, पारिवारिक डिनर या औपचारिक रस्म में मौसम बाहर रहता है और बुज़ुर्गों, बच्चों व मेहमानों को एक ही जगह सहजता मिलती है।',
            'जब मेहमानों में कई पीढ़ियाँ हों या आप बैठकर चलने वाला साफ़ कार्यक्रम चाहते हों, तब यह विकल्प ज़्यादा आरामदायक रहता है। बदले में खुले मैदान का माहौल छोड़ना पड़ता है, लेकिन मौसम की अनिश्चितता भी बाहर रहती है।',
          ],
          points: [
            {
              title: 'इसके लिए चुनें',
              body: 'रिसेप्शन, सगाई, पारिवारिक डिनर और औपचारिक समारोह, जहाँ तापमान-नियंत्रण ज़रूरी हो।',
            },
            {
              title: 'पहले पूछें',
              body: 'आपकी मेहमान संख्या पर हॉल की बैठक, मुख्य मंच की जगह और आने-जाने का रास्ता कैसे तय होगा।',
            },
            {
              title: 'व्यक्तिगत रूप से पुष्टि करें',
              body: 'एयर-कंडीशनिंग का समय, अनुमत सजावट और चुनी तारीख की वेन्यू शर्तें।',
            },
          ],
        },
        {
          eyebrow: 'विज़िट गाइड',
          heading: 'हॉल विज़िट में क्या देखें',
          paragraphs: [
            'तारीख की पूछताछ के बाद, हॉल खाली होने पर टीम व्यक्तिगत विज़िट कराती है। कमरे को उसी तरह चलकर देखें जैसे मेहमान देखेंगे: प्रवेश से मुख्य जगह तक, बैठक की कतारों के पास से भोजन क्षेत्र तक। टीम से पूछें कि रस्म और रिसेप्शन के लिए कमरा कैसे बदलता है।',
            'अनुमानित मेहमान संख्या और दो-तीन संभावित तारीखें साथ लाएँ। तब टीम वेबसाइट के अनुमान के बजाय आपकी तारीख के हिसाब से वास्तविक व्यवस्था बता सकती है। क्षमता, दरें, मेन्यू और सजावट की अनुमति प्रबंधन सीधे पुष्ट करता है।',
          ],
          points: [
            {
              title: 'नज़र का कोण',
              body: 'जाँचें कि हर बैठक से मुख्य मंच और कार्यक्रम साफ़ दिखता है।',
            },
            {
              title: 'आवाजाही',
              body: 'प्रवेश, बैठक और भोजन के बीच मेहमानों का रास्ता सहज है या नहीं।',
            },
            {
              title: 'लिखित पुष्टि',
              body: 'तारीख, समय, सुविधाएँ और शर्तें लिखित में लें, ज़ुबानी अनुमान पर न छोड़ें।',
            },
          ],
        },
      ],
      faqs: [
        {
          question: 'क्या एयर-कंडीशन्ड बैंक्वेट हॉल गर्मी में शादी के लिए ठीक है?',
          answer: 'हॉल देव पैलेस का इनडोर, एयर-कंडीशन्ड विकल्प है, इसलिए बाहर के मौसम पर निर्भरता कम रहती है। एयर-कंडीशनिंग का समय, बैठक और तारीख की उपलब्धता वेन्यू टीम से सीधे पुष्ट करें; ये आपके कार्यक्रम पर निर्भर करते हैं।',
        },
        {
          question: 'क्या बुकिंग राशि देने से पहले हॉल देख सकते हैं?',
          answer: 'हाँ — हॉल खाली होने पर तारीख की पूछताछ के बाद टीम व्यक्तिगत विज़िट कराती है। अपने कार्यक्रम जैसी बैठक देखने के लिए कहें, ताकि आप वास्तविक व्यवस्था के हिसाब से तुलना कर सकें।',
        },
        {
          question: 'क्या हॉल बुकिंग में सजावट और कैटरिंग शामिल है?',
          answer: 'सजावट, कैटरिंग और अन्य व्यवस्थाएँ प्रबंधन से सीधे तय होती हैं। वेबसाइट पर तय पैकेज नहीं दिए गए हैं, इसलिए पैसा देने से पहले सभी शामिल सुविधाएँ और अनुमतियाँ लिखित में पुष्ट करें।',
        },
      ],
      ctaHeading: 'इनडोर समारोह की योजना है?',
      ctaBody: 'अपनी पसंदीदा तारीख और अनुमानित मेहमान संख्या भेजें; टीम उपलब्धता पुष्ट करके विज़िट तय करेगी।',
      note: 'क्षमता, दरें और शामिल सुविधाएँ आपकी तारीख के हिसाब से वेन्यू टीम पुष्ट करती है।',
    },
  },
  'open-air-lawn': {
    en: {
      eyebrow: 'LAWN PLANNING',
      heading: 'Making the open-air lawn work for your date',
      lead: 'The lawn gives a celebration room to breathe and a flexible seating plan, but weather and arrangements need a clear conversation first.',
      sections: [
        {
          eyebrow: 'WHY THE LAWN',
          heading: 'Why families choose the open-air lawn',
          paragraphs: [
            'The open-air lawn gives a celebration room to breathe. A barat welcome, haldi or mehndi in daylight, an evening sangeet or a relaxed reception can use the sky and the greenery as part of the setting, which is hard to recreate inside a closed hall.',
            'The lawn is also flexible: seating can follow the ritual and the meal instead of being fixed in rows. That flexibility is useful for mixed-format functions, but it also means the layout needs a proper conversation rather than a copy-paste package.',
          ],
          points: [
            {
              title: 'Best for',
              body: 'Daytime haldi or mehndi, evening sangeet, barat welcome and receptions that benefit from an open setting.',
            },
            {
              title: 'Weather plan',
              body: 'Ask what happens if it rains or if heat becomes uncomfortable on your date.',
            },
            {
              title: 'Layout',
              body: 'Confirm where guests sit, where the ceremony happens and how the meal service flows.',
            },
          ],
        },
        {
          eyebrow: 'WEATHER & FLOW',
          heading: 'Planning around Gorakhpur weather',
          paragraphs: [
            'An open-air function depends on the season and the hour. A winter afternoon and a monsoon evening need different contingency plans. Before finalising the lawn, ask the team how they handle rain, strong sun and sudden temperature changes, and what indoor space — if any — can be used as a fallback.',
            'Also check the practical details that affect guests: lighting after sunset, sound arrangements, access from Rampur Tiraha and the walking route between the lawn and the indoor areas. These are the questions that prevent surprises on the day.',
          ],
          points: [
            {
              title: 'Season check',
              body: 'Ask about heat, rain and winter conditions for your specific date.',
            },
            {
              title: 'Evening readiness',
              body: 'Confirm lighting and sound arrangements before sunset.',
            },
            {
              title: 'Guest comfort',
              body: 'Discuss seating, shade and the route for older guests.',
            },
          ],
        },
      ],
      faqs: [
        {
          question: 'What happens if it rains during a lawn function?',
          answer: 'Weather contingency is confirmed by the venue team for your date. Ask directly what covered or indoor fallback is available and get the plan in writing before you finalise an outdoor layout.',
        },
        {
          question: 'Is the lawn suitable for a daytime haldi or mehndi?',
          answer: 'Daytime lawn functions are common, but comfort depends on the season and the hour. Discuss shade, seating and the time of day with the team so the setup suits your guests.',
        },
        {
          question: 'Can we use our own decorator on the lawn?',
          answer: 'Décor permissions and setup timings are decided by venue management. Share your decorator’s plan early and confirm access, materials and cleanup responsibilities in writing.',
        },
      ],
      ctaHeading: 'Planning a celebration under the sky?',
      ctaBody: 'Share your preferred date and approximate guest count; the team will discuss availability and weather options with you.',
      note: 'Weather contingency, capacity and inclusions are confirmed by the venue team for your specific date.',
    },
    hi: {
      eyebrow: 'लॉन प्लानिंग',
      heading: 'खुले लॉन को अपनी तारीख के लिए तैयार करें',
      lead: 'लॉन समारोह को खुली जगह और लचीली बैठक देता है, लेकिन मौसम और व्यवस्था पर पहले साफ़ बात होनी चाहिए।',
      sections: [
        {
          eyebrow: 'लॉन क्यों',
          heading: 'परिवार खुला लॉन क्यों चुनते हैं',
          paragraphs: [
            'खुले लॉन में समारोह को साँस लेने की जगह मिलती है। बारात का स्वागत, दिन की हल्दी या मेहंदी, शाम का संगीत या सहज रिसेप्शन — आसमान और हरियाली माहौल का हिस्सा बन जाते हैं, जो बंद हॉल में दोबारा नहीं बनाया जा सकता।',
            'लॉन लचीला भी है: बैठक रस्म और भोजन के हिसाब से बदल सकती है। यह मिक्स फॉर्मेट कार्यक्रमों के लिए उपयोगी है, लेकिन इसका मतलब यह भी है कि बैठक पर सही बातचीत ज़रूरी है, तैयार पैकेज पर निर्भरता नहीं।',
          ],
          points: [
            {
              title: 'किसके लिए अच्छा',
              body: 'दिन की हल्दी-मेहंदी, शाम का संगीत, बारात स्वागत और खुले माहौल वाले रिसेप्शन।',
            },
            {
              title: 'मौसम योजना',
              body: 'बारिश या गर्मी बढ़ने पर क्या विकल्प है, यह अपनी तारीख के लिए पूछें।',
            },
            {
              title: 'बैठक',
              body: 'मेहमान कहाँ बैठेंगे, रस्म कहाँ होगी और भोजन कैसे आगे बढ़ेगा।',
            },
          ],
        },
        {
          eyebrow: 'मौसम और प्रवाह',
          heading: 'गोरखपुर के मौसम के हिसाब से योजना',
          paragraphs: [
            'खुला समारोह मौसम और समय पर निर्भर करता है। सर्दी की दोपहर और बारिश की शाम के लिए अलग तैयारी चाहिए। लॉन पक्का करने से पहले टीम से पूछें कि बारिश, तेज़ धूप या अचानक तापमान बदलने पर क्या योजना है और अंदर की कौन-सी जगह वैकल्पिक रूप से उपयोग हो सकती है।',
            'उन व्यावहारिक बातों की भी जाँच करें जो मेहमानों को सीधे महसूस होती हैं: सूरज ढलने के बाद रोशनी, आवाज़ की व्यवस्था, रामपुर तिराहा से पहुँच और लॉन से इनडोर हिस्से तक चलने का रास्ता। यही सवाल दिन पर होने वाली अचानक परेशानियों को रोकते हैं।',
          ],
          points: [
            {
              title: 'मौसम जाँच',
              body: 'अपनी तारीख पर गर्मी, बारिश और सर्दी की स्थिति पूछें।',
            },
            {
              title: 'शाम की तैयारी',
              body: 'सूरज ढलने से पहले रोशनी और आवाज़ की व्यवस्था पुष्ट करें।',
            },
            {
              title: 'मेहमानों का आराम',
              body: 'बैठक, छाया और बुज़ुर्ग मेहमानों के रास्ते पर बात करें।',
            },
          ],
        },
      ],
      faqs: [
        {
          question: 'लॉन कार्यक्रम में बारिश हो जाए तो क्या होगा?',
          answer: 'आपकी तारीख के लिए मौसम विकल्प वेन्यू टीम पुष्ट करती है। सीधे पूछें कि कवर या इनडोर वैकल्पिक व्यवस्था क्या उपलब्ध है, और बाहरी बैठक पक्की करने से पहले योजना लिखित में लें।',
        },
        {
          question: 'क्या लॉन दिन की हल्दी या मेहंदी के लिए ठीक है?',
          answer: 'दिन के लॉन कार्यक्रम आम हैं, लेकिन आराम मौसम और समय पर निर्भर करता है। टीम से छाया, बैठक और दिन के समय पर बात करें, ताकि व्यवस्था मेहमानों के अनुकूल रहे।',
        },
        {
          question: 'क्या हम लॉन पर अपना सजावटकर्ता ला सकते हैं?',
          answer: 'सजावट की अनुमति और सेटअप का समय वेन्यू प्रबंधन तय करता है। अपने सजावटकर्ता की योजना समय पर बताएँ और प्रवेश, सामग्री व सफ़ाई की ज़िम्मेदारी लिखित में पुष्ट करें।',
        },
      ],
      ctaHeading: 'खुले आसमान के नीचे समारोह की योजना है?',
      ctaBody: 'अपनी पसंदीदा तारीख और अनुमानित मेहमान संख्या भेजें; टीम उपलब्धता और मौसम विकल्प पर बात करेगी।',
      note: 'मौसम विकल्प, क्षमता और शामिल सुविधाएँ आपकी तारीख के हिसाब से वेन्यू टीम पुष्ट करती है।',
    },
  },
};

export function resolveSpaceGuide(slug: string, language: Language): SpaceGuide | null {
  if (slug !== 'ac-banquet-hall' && slug !== 'open-air-lawn') return null;
  return SPACE_GUIDES[slug][language];
}
