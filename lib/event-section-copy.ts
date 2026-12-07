import type { Language } from './language';
import type { EventThemeKey } from './shared/schemas';

export interface EventSectionCopy {
  timelineEyebrow: string;
  timelineTitle: string;
  timelineDescription: string;
  notesTitle: string;
  faqTitle: string;
  faqDescription: string;
  companionTitle: string;
}

const EN: Partial<Record<EventThemeKey, EventSectionCopy>> = {
  wedding: {
    timelineEyebrow: 'WEDDING DAY FLOW',
    timelineTitle: 'How a wedding day moves through the venue.',
    timelineDescription:
      'Baraat arrival, jaimala, dinner and late-night pheras each need a different kind of room, light and seating. This is the usual sequence families plan.',
    notesTitle: 'Wedding venue planning notes for Gorakhpur families.',
    faqTitle: 'Wedding venue questions families ask.',
    faqDescription:
      'Practical answers on the hall, lawn, baraat timing, dining and confirming a date at Dev Palace.',
    companionTitle: 'Reception, Haldi and Sangeet around the wedding.',
  },
  haldi: {
    timelineEyebrow: 'HALDI MORNING FLOW',
    timelineTitle: 'How a Haldi ceremony moves through the lawn and hall.',
    timelineDescription:
      'From the first Haldi dab to lunch and photographs, a daytime function depends on light, shade and a calm indoor fallback. Here is how the lawn and hall are usually used.',
    notesTitle: 'Haldi venue planning notes for daytime functions.',
    faqTitle: 'Haldi ceremony questions before booking.',
    faqDescription:
      'Answers on daytime timing, lawn setup, the air-conditioned hall and visiting the venue.',
    companionTitle: 'Mehndi, Sangeet and wedding functions at the same venue.',
  },
  mehndi: {
    timelineEyebrow: 'MEHNDI AFTERNOON FLOW',
    timelineTitle: 'How a Mehndi afternoon moves through the courtyard.',
    timelineDescription:
      'The venue plan follows the artists, shade and guest flow rather than a fixed stage programme. This is how a relaxed afternoon usually takes shape.',
    notesTitle: 'Mehndi venue planning notes for a daytime celebration.',
    faqTitle: 'Mehndi venue questions families ask.',
    faqDescription:
      'What to confirm about the artists’ corner, shade, refreshments and indoor backup.',
    companionTitle: 'Haldi, Sangeet and wedding functions nearby.',
  },
  sangeet: {
    timelineEyebrow: 'SANGEET NIGHT FLOW',
    timelineTitle: 'How a Sangeet night moves from preparation to farewell.',
    timelineDescription:
      'The evening is shaped around the stage, guest seating, dinner service and the performance order. Here is the sequence most families discuss before a date is confirmed.',
    notesTitle: 'Sangeet venue planning notes for Gorakhpur families.',
    faqTitle: 'Sangeet venue questions before booking.',
    faqDescription:
      'What to ask about the stage, seating, dining flow and late-evening timings.',
    companionTitle: 'Wedding, Mehndi and reception functions at the same venue.',
  },
  anniversary: {
    timelineEyebrow: 'ANNIVERSARY EVENING FLOW',
    timelineTitle: 'How an anniversary evening moves through the venue.',
    timelineDescription:
      'A milestone evening is built around arrival, the cake and garland moment, speeches and a comfortable dinner rather than a long programme. The hall and lawn are arranged for your guest mix.',
    notesTitle: 'Anniversary planning notes for Gorakhpur families.',
    faqTitle: 'Anniversary venue questions families ask.',
    faqDescription:
      'What to confirm about the milestone, guest count, elder seating and the celebration setup.',
    companionTitle: 'Birthdays, get-togethers and engagements at the same venue.',
  },
  engagement: {
    timelineEyebrow: 'SAGAYI CEREMONY FLOW',
    timelineTitle: 'How a ring ceremony moves through the hall.',
    timelineDescription:
      'An engagement is a short function with a careful seating plan. Arrival, the ring exchange, blessings and the meal follow each other quickly, so the layout is decided before the date.',
    notesTitle: 'Sagayi and engagement planning notes.',
    faqTitle: 'Engagement and ring ceremony questions.',
    faqDescription:
      'What to ask about the stage, elder seating, ring ceremony timings and the meal.',
    companionTitle: 'Wedding, Mehndi and Sangeet around the engagement.',
  },
  party: {
    timelineEyebrow: 'PARTY & GET-TOGETHER FLOW',
    timelineTitle: 'How an evening get-together is set up.',
    timelineDescription:
      'A party layout is planned for conversation rather than ceremony. Arrival, the programme or games and dinner follow a looser sequence, with the hall or lawn chosen for your group.',
    notesTitle: 'Party hall planning notes for Gorakhpur groups.',
    faqTitle: 'Party hall and get-together questions.',
    faqDescription:
      'What to confirm about group size, timings, music volume and the dining setup.',
    companionTitle: 'Birthdays, anniversaries and other family occasions.',
  },
  birthday: {
    timelineEyebrow: 'BIRTHDAY CELEBRATION FLOW',
    timelineTitle: 'How a family birthday moves through the venue.',
    timelineDescription:
      'Birthday plans usually revolve around arrival, cake, food and photographs rather than a long stage programme. The hall or lawn is arranged around the age group and the time of day.',
    notesTitle: 'Birthday party planning notes for Gorakhpur families.',
    faqTitle: 'Birthday party venue questions.',
    faqDescription:
      'What to confirm about guest count, timing, seating and the celebration setup.',
    companionTitle: 'Other family celebrations at the same venue.',
  },
};

const HI: Partial<Record<EventThemeKey, EventSectionCopy>> = {
  wedding: {
    timelineEyebrow: 'शादी के दिन का क्रम',
    timelineTitle: 'शादी का दिन वेन्यू में कैसे आगे बढ़ता है।',
    timelineDescription:
      'बारात आगमन, जयमाला, भोजन और देर रात के फेरों के लिए अलग जगह, रोशनी और बैठक चाहिए। परिवार आमतौर पर यही क्रम तय करते हैं।',
    notesTitle: 'गोरखपुर के परिवारों के लिए वेडिंग वेन्यू योजना नोट्स।',
    faqTitle: 'वेडिंग वेन्यू के सवाल जो परिवार पूछते हैं।',
    faqDescription:
      'हॉल, लॉन, बारात के समय, भोजन और तारीख की पुष्टि पर व्यावहारिक जवाब।',
    companionTitle: 'शादी के आसपास रिसेप्शन, हल्दी और संगीत।',
  },
  haldi: {
    timelineEyebrow: 'हल्दी की सुबह का क्रम',
    timelineTitle: 'हल्दी की रस्म लॉन और हॉल में कैसे आगे बढ़ती है।',
    timelineDescription:
      'पहली हल्दी से भोजन और तस्वीरों तक, दिन के कार्यक्रम में रोशनी, छाया और शांत इनडोर विकल्प अहम होते हैं।',
    notesTitle: 'दिन के कार्यक्रमों के लिए हल्दी वेन्यू योजना नोट्स।',
    faqTitle: 'हल्दी सेरेमनी से पहले परिवार क्या पूछते हैं।',
    faqDescription:
      'दिन का समय, लॉन सेटअप, एसी हॉल और वेन्यू विज़िट से जुड़े जवाब।',
    companionTitle: 'उसी वेन्यू पर मेहंदी, संगीत और शादी के कार्यक्रम।',
  },
  mehndi: {
    timelineEyebrow: 'मेहंदी की दोपहर का क्रम',
    timelineTitle: 'मेहंदी की दोपहर आँगन में कैसे बीतती है।',
    timelineDescription:
      'योजना कलाकारों, छाया और मेहमानों के आने-जाने के हिसाब से बनती है, किसी तय मंच कार्यक्रम से नहीं।',
    notesTitle: 'दिन के उत्सव के लिए मेहंदी वेन्यू योजना नोट्स।',
    faqTitle: 'मेहंदी वेन्यू के सवाल जो परिवार पूछते हैं।',
    faqDescription:
      'कलाकारों की जगह, छाया, रिफ्रेशमेंट और इनडोर विकल्प पर क्या तय करें।',
    companionTitle: 'पास ही हल्दी, संगीत और शादी के कार्यक्रम।',
  },
  sangeet: {
    timelineEyebrow: 'संगीत की शाम का क्रम',
    timelineTitle: 'संगीत की शाम तैयारी से विदाई तक कैसे चलती है।',
    timelineDescription:
      'शाम मंच, मेहमानों की बैठक, भोजन और प्रस्तुतियों के क्रम के हिसाब से बनती है।',
    notesTitle: 'गोरखपुर के परिवारों के लिए संगीत वेन्यू योजना नोट्स।',
    faqTitle: 'संगीत वेन्यू बुक करने से पहले के सवाल।',
    faqDescription:
      'मंच, बैठक, भोजन और देर शाम के समय के बारे में क्या पूछें।',
    companionTitle: 'उसी वेन्यू पर शादी, मेहंदी और रिसेप्शन।',
  },
  anniversary: {
    timelineEyebrow: 'वर्षगाँठ की शाम का क्रम',
    timelineTitle: 'वर्षगाँठ की शाम वेन्यू में कैसे आगे बढ़ती है।',
    timelineDescription:
      'यह शाम स्वागत, केक और वरमाला के क्षण, भाषण और आरामदायक भोजन के आसपास बनती है, लंबे कार्यक्रम के आसपास नहीं।',
    notesTitle: 'गोरखपुर के परिवारों के लिए वर्षगाँठ योजना नोट्स।',
    faqTitle: 'वर्षगाँठ वेन्यू के सवाल जो परिवार पूछते हैं।',
    faqDescription:
      'अवसर, मेहमानों की संख्या, बड़ों की बैठक और सेटअप पर क्या पुष्टि करें।',
    companionTitle: 'उसी वेन्यू पर जन्मदिन, मिलन और सगाई।',
  },
  engagement: {
    timelineEyebrow: 'सगाई की रस्म का क्रम',
    timelineTitle: 'रिंग सेरेमनी हॉल में कैसे आगे बढ़ती है।',
    timelineDescription:
      'सगाई छोटी रस्म है, पर बैठक सोच-समझकर चाहिए। आगमन, रिंग एक्सचेंज, आशीर्वाद और भोजन तेज़ी से एक-दूसरे के बाद आते हैं।',
    notesTitle: 'सगाई और रिंग सेरेमनी के लिए योजना नोट्स।',
    faqTitle: 'सगाई और रिंग सेरेमनी के सवाल।',
    faqDescription:
      'स्टेज, बड़ों की बैठक, रस्म के समय और भोजन पर क्या पूछें।',
    companionTitle: 'सगाई के आसपास शादी, मेहंदी और संगीत।',
  },
  party: {
    timelineEyebrow: 'पार्टी और मिलन का क्रम',
    timelineTitle: 'शाम का मिलन समारोह कैसे सजाया जाता है।',
    timelineDescription:
      'पार्टी का लेआउट रस्म की जगह बातचीत के लिए बनता है। आगमन, कार्यक्रम या खेल और भोजन एक ढीले क्रम में चलते हैं।',
    notesTitle: 'गोरखपुर के समूहों के लिए पार्टी हॉल योजना नोट्स।',
    faqTitle: 'पार्टी हॉल और मिलन के सवाल।',
    faqDescription:
      'समूह की संख्या, समय, संगीत की आवाज़ और भोजन सेटअप पर क्या पुष्टि करें।',
    companionTitle: 'जन्मदिन, वर्षगाँठ और परिवार के अन्य अवसर।',
  },
  birthday: {
    timelineEyebrow: 'जन्मदिन का क्रम',
    timelineTitle: 'पारिवारिक जन्मदिन वेन्यू में कैसे आगे बढ़ता है।',
    timelineDescription:
      'जन्मदिन की योजना आमतौर पर स्वागत, केक, भोजन और तस्वीरों के आसपास बनती है, लंबे मंच कार्यक्रम के आसपास नहीं।',
    notesTitle: 'गोरखपुर के परिवारों के लिए जन्मदिन योजना नोट्स।',
    faqTitle: 'जन्मदिन पार्टी वेन्यू के सवाल।',
    faqDescription:
      'मेहमानों की संख्या, समय, बैठक और सेटअप पर क्या पुष्टि करें।',
    companionTitle: 'उसी वेन्यू पर परिवार के अन्य समारोह।',
  },
};

const EN_FALLBACK: EventSectionCopy = {
  timelineEyebrow: 'THE CELEBRATION DAY',
  timelineTitle: 'A gentle rhythm from arrival to farewell.',
  timelineDescription:
    'Select a stage to see how the venue team plans the movement of guests, rituals, and dining.',
  notesTitle: 'Small decisions that make the day feel unhurried.',
  faqTitle: 'Things families usually ask before booking.',
  faqDescription:
    'These answers cover the formats shown on this page. Date availability, menus, décor, and vendor arrangements are confirmed directly by the team.',
  companionTitle: 'Other functions that pair well with this occasion.',
};

const HI_FALLBACK: EventSectionCopy = {
  timelineEyebrow: 'समारोह का दिन',
  timelineTitle: 'स्वागत से विदाई तक एक सहज लय।',
  timelineDescription:
    'हर चरण पर क्लिक करके देखें कि टीम मेहमानों, रस्मों और भोजन की गति कैसे संभालती है।',
  notesTitle: 'छोटी तैयारियाँ, जो दिन को बिना जल्दबाज़ी का बनाती हैं।',
  faqTitle: 'बुकिंग से पहले अक्सर पूछे जाने वाले सवाल।',
  faqDescription:
    'इन जवाबों में इस पेज पर दिखाए गए वेन्यू प्रारूपों की जानकारी है। तारीख, मेन्यू, सजावट और वेंडर व्यवस्था की पुष्टि टीम सीधे करती है।',
  companionTitle: 'इस अवसर के साथ अच्छी तरह जुड़ने वाले अन्य समारोह।',
};

export function resolveEventSectionCopy(
  themeKey: EventThemeKey,
  language: Language,
): EventSectionCopy {
  if (language === 'hi') return HI[themeKey] ?? HI_FALLBACK;
  return EN[themeKey] ?? EN_FALLBACK;
}
