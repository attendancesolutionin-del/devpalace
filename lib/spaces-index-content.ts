import type { Language } from './language';

export interface SpacesHubFaq {
  question: string;
  answer: string;
}

export interface SpacesHubLink {
  label: string;
  href: string;
}

export interface SpacesHubCard {
  eyebrow: string;
  title: string;
  body: string;
  link: SpacesHubLink;
}

export interface SpacesHubGuide {
  compareEyebrow: string;
  compareTitle: string;
  compareIntro: string;
  compareCards: SpacesHubCard[];
  checklistEyebrow: string;
  checklistTitle: string;
  checklistIntro: string;
  checklist: string[];
  localEyebrow: string;
  localTitle: string;
  localParagraphs: [string, string];
  localLink: SpacesHubLink;
  faqEyebrow: string;
  faqTitle: string;
  faqIntro: string;
  faqs: SpacesHubFaq[];
}

const en: SpacesHubGuide = {
  compareEyebrow: 'CHOOSE BY FUNCTION',
  compareTitle: 'AC banquet hall or open-air lawn: which one fits the day?',
  compareIntro:
    'The right setting depends on the function, the time of day and how guests will move. Both sit at the same Khorabar address, so a wedding can use the lawn for arrival or photographs and the hall for the formal stage without sending anyone to a second venue.',
  compareCards: [
    {
      eyebrow: 'INDOOR SETTING',
      title: 'The AC hall keeps the programme in one room',
      body:
        'Receptions, engagement ceremonies, Sangeet stages and late-night pheras usually need a contained setting where the formal sequence does not depend on the weather. The indoor hall is air-conditioned, which matters for summer afternoons and long evenings with elders present.',
      link: { label: 'See the AC banquet hall', href: '/banquet-spaces/ac-banquet-hall' },
    },
    {
      eyebrow: 'OPEN-AIR SETTING',
      title: 'The lawn gives the celebration room to breathe',
      body:
        'A baraat welcome, daytime Haldi, a Mehndi courtyard or dinner under the sky often works better in open air. Guests can move between groups without feeling packed into one room, and photographs get the natural light of the hour.',
      link: { label: 'See the open-air lawn', href: '/banquet-spaces/open-air-lawn' },
    },
    {
      eyebrow: 'WHEN TO USE BOTH',
      title: 'Many weddings discuss both settings',
      body:
        'The sequence decides. Families often talk through the lawn for arrival and photographs, then the hall for jaimala, dinner and pheras. Walking the route together is the simplest way to see whether one setting is enough or the day needs both.',
      link: { label: 'Send an event enquiry', href: '/book-now' },
    },
  ],
  checklistEyebrow: 'PRACTICAL CHECKLIST',
  checklistTitle: 'What to compare before booking a banquet hall in Gorakhpur',
  checklistIntro:
    'Ask about the date, the sequence of functions and how guests will move between arrival, ceremony and dinner. The room matters, but the transitions decide whether the evening feels calm.',
  checklist: [
    'Function first: a reception and a daytime Haldi do not need the same setting, seating or light.',
    'Guest movement: where the baraat welcome, elder seating, stage, dining and photographs will sit in relation to each other.',
    'Weather review: for an open-air function, ask how the plan is reassessed if the day turns unusually hot or wet.',
    'Décor and vendor movement: confirm setup timings and what the venue allows before finalising external vendors.',
    'Arrival directions: give out-of-town relatives the Rampur Tiraha and Sanskriti Public School landmarks, not only the venue name.',
    'Written date confirmation: website availability is an enquiry, not a booking; the management team confirms the date directly.',
  ],
  localEyebrow: 'KHORABAR, GORAKHPUR',
  localTitle: 'A banquet hall with lawn in Khorabar, Gorakhpur',
  localParagraphs: [
    'Dev Palace sits at Rampur Tiraha in Khorabar, near Sanskriti Public School and Engineering College. That one address holds both the air-conditioned hall and the open-air lawn, which is useful when different functions need different settings on the same day.',
    'Local families usually visit before fixing a date. Relatives travelling in from elsewhere can use Rampur Tiraha and the school or college as the landmark. Call 099-368-93530 before travelling so the team can confirm the visit window and current availability.',
  ],
  localLink: {
    label: 'Read the Khorabar banquet hall guide',
    href: '/banquet-hall-in-khorabar-gorakhpur',
  },
  faqEyebrow: 'SPACE QUESTIONS',
  faqTitle: 'Questions families ask about the hall and lawn',
  faqIntro:
    'These answers describe the two settings shown above. Capacity, setup and date availability are confirmed directly by the Dev Palace team.',
  faqs: [
    {
      question: 'Can we use both the AC hall and the lawn for one wedding?',
      answer:
        'Yes, subject to availability and the sequence you plan. Many families discuss the lawn for the baraat welcome or photographs and the hall for the stage, dinner or pheras. The team confirms what is possible for your date during the walkthrough.',
    },
    {
      question: 'Is the indoor banquet hall air-conditioned?',
      answer:
        'Yes. The indoor banquet hall at Dev Palace is air-conditioned. The open-air celebration lawn is a separate outdoor setting on the same property.',
    },
    {
      question: 'How is capacity confirmed for our guest count?',
      answer:
        'Capacity and seating are not fixed on this page. Share your approximate guest count and function type with the team; they confirm the suitable layout and limits directly for your date.',
    },
    {
      question: 'Where in Gorakhpur is Dev Palace?',
      answer:
        'Dev Palace is in Khorabar at Rampur Tiraha, near Sanskriti Public School and Engineering College, Gorakhpur. Call 099-368-93530 or use the directions link before visiting.',
    },
    {
      question: 'Can a Haldi or Mehndi be held on the lawn with a reception in the hall?',
      answer:
        'That pairing is discussed regularly. A daytime lawn function and an indoor evening reception can be planned around the same visit, but timings, turnaround and availability must be confirmed by management.',
    },
  ],
};

const hi: SpacesHubGuide = {
  compareEyebrow: 'कार्य के अनुसार चुनें',
  compareTitle: 'एसी बैंक्वेट हॉल या खुला लॉन: कौन-सी सेटिंग सही है?',
  compareIntro:
    'सही जगह इस बात पर तय होती है कि कार्यक्रम क्या है, दिन का कौन-सा समय है और मेहमान कैसे आ-जा रहे हैं। दोनों सेटिंग एक ही खोराबर पते पर हैं, इसलिए बारात या फ़ोटोशूट लॉन में और औपचारिक मंच हॉल में हो सकता है — मेहमानों को दूसरे वेन्यू तक नहीं जाना पड़ता।',
  compareCards: [
    {
      eyebrow: 'इनडोर सेटिंग',
      title: 'एसी हॉल कार्यक्रम को एक ही जगह रखता है',
      body:
        'रिसेप्शन, सगाई, संगीत का मंच और देर रात के फेरे अक्सर ऐसी जगह माँगते हैं जहाँ क्रम मौसम पर निर्भर न हो। इनडोर हॉल वातानुकूलित है, जो गर्मी की दोपहर और बड़ों के साथ लंबी शाम में उपयोगी रहता है।',
      link: { label: 'एसी बैंक्वेट हॉल देखें', href: '/banquet-spaces/ac-banquet-hall' },
    },
    {
      eyebrow: 'खुली हवा की सेटिंग',
      title: 'लॉन उत्सव को साँस लेने की जगह देता है',
      body:
        'बारात का स्वागत, दिन की हल्दी, मेहंदी की बैठक या खुले आसमान के नीचे भोजन अक्सर खुली जगह में बेहतर लगता है। मेहमान एक ही कमरे में सिमटे बिना समूहों के बीच आ-जा सकते हैं, और तस्वीरों को उस समय की प्राकृतिक रोशनी मिलती है।',
      link: { label: 'खुला लॉन देखें', href: '/banquet-spaces/open-air-lawn' },
    },
    {
      eyebrow: 'दोनों कब ज़रूरी हैं',
      title: 'कई शादियों में दोनों सेटिंग पर बात होती है',
      body:
        'फैसला कार्यक्रम के क्रम से होता है। परिवार अक्सर स्वागत और तस्वीरों के लिए लॉन, फिर जयमाला, भोजन और फेरों के लिए हॉल पर बात करते हैं। साथ में पूरा रास्ता चलकर देखना सबसे आसान तरीका है कि एक सेटिंग पर्याप्त है या दिन को दोनों की ज़रूरत है।',
      link: { label: 'कार्यक्रम के लिए पूछताछ करें', href: '/book-now' },
    },
  ],
  checklistEyebrow: 'व्यावहारिक चेकलिस्ट',
  checklistTitle: 'गोरखपुर में बैंक्वेट हॉल बुक करने से पहले क्या तुलना करें',
  checklistIntro:
    'तारीख, कार्यक्रमों का क्रम और मेहमानों के आने-जाने के बारे में पूछें। कमरा अहम है, पर असली फर्क स्वागत, रस्म और भोजन के बीच के बदलावों में दिखता है।',
  checklist: [
    'पहले कार्यक्रम: रिसेप्शन और दिन की हल्दी के लिए एक जैसी सेटिंग, बैठक या रोशनी नहीं चाहिए।',
    'मेहमानों का आना-जाना: बारात स्वागत, बड़ों की बैठक, मंच, भोजन और तस्वीरों के क्षेत्र एक-दूसरे के हिसाब से कहाँ बनेंगे।',
    'मौसम की समीक्षा: खुले लॉन के कार्यक्रम के लिए पूछें कि दिन असामान्य रूप से गर्म या बारिश वाला हो तो योजना कैसे दोबारा देखी जाती है।',
    'सजावट और वेंडर: बाहरी वेंडर तय करने से पहले सेटअप का समय और वेन्यू की अनुमति वाली बातें स्पष्ट कर लें।',
    'आने का रास्ता: बाहर से आने वाले रिश्तेदारों को सिर्फ वेन्यू का नाम नहीं, रामपुर तिराहा और संस्कृति पब्लिक स्कूल का लैंडमार्क भी बताएँ।',
    'तारीख की लिखित पुष्टि: वेबसाइट से पूछताछ बुकिंग नहीं है; तारीख की पुष्टि प्रबंधन टीम सीधे करती है।',
  ],
  localEyebrow: 'खोराबर, गोरखपुर',
  localTitle: 'खोराबर, गोरखपुर में बैंक्वेट हॉल और लॉन',
  localParagraphs: [
    'देव पैलेस खोराबर के रामपुर तिराहा में, संस्कृति पब्लिक स्कूल और इंजीनियरिंग कॉलेज के पास है। एक ही पते पर वातानुकूलित हॉल और खुला लॉन है, जो तब उपयोगी होता है जब एक ही दिन अलग-अलग रस्मों को अलग सेटिंग चाहिए।',
    'स्थानीय परिवार तारीख तय करने से पहले आकर देखना पसंद करते हैं। बाहर से आने वाले रिश्तेदार रामपुर तिराहा और स्कूल या कॉलेज को लैंडमार्क की तरह इस्तेमाल कर सकते हैं। आने से पहले 099-368-93530 पर कॉल करें, ताकि टीम विज़िट का समय और मौजूदा उपलब्धता बता सके।',
  ],
  localLink: {
    label: 'खोराबर बैंक्वेट हॉल गाइड पढ़ें',
    href: '/banquet-hall-in-khorabar-gorakhpur',
  },
  faqEyebrow: 'स्पेस के सवाल',
  faqTitle: 'हॉल और लॉन के बारे में परिवार क्या पूछते हैं',
  faqIntro:
    'ये जवाब ऊपर दिखाई गई दोनों सेटिंग की जानकारी देते हैं। क्षमता, सेटअप और तारीख की उपलब्धता देव पैलेस टीम सीधे पुष्टि करती है।',
  faqs: [
    {
      question: 'क्या एक ही शादी में एसी हॉल और लॉन दोनों इस्तेमाल हो सकते हैं?',
      answer:
        'हाँ, उपलब्धता और आपके तय क्रम के अनुसार। कई परिवार बारात स्वागत या तस्वीरों के लिए लॉन और मंच, भोजन या फेरों के लिए हॉल पर बात करते हैं। विज़िट के दौरान टीम आपकी तारीख के लिए संभव व्यवस्था की पुष्टि करती है।',
    },
    {
      question: 'क्या इनडोर बैंक्वेट हॉल वातानुकूलित है?',
      answer:
        'हाँ। देव पैलेस का इनडोर बैंक्वेट हॉल वातानुकूलित है। खुला सेलिब्रेशन लॉन उसी परिसर में अलग आउटडोर सेटिंग है।',
    },
    {
      question: 'हमारे मेहमानों की संख्या के लिए क्षमता कैसे तय होती है?',
      answer:
        'इस पेज पर क्षमता और बैठक की कोई तय संख्या नहीं दी गई है। अनुमानित मेहमान और कार्यक्रम का प्रकार बताएँ; टीम आपकी तारीख के लिए उपयुक्त बैठक और सीमा सीधे पुष्टि करती है।',
    },
    {
      question: 'गोरखपुर में देव पैलेस कहाँ है?',
      answer:
        'देव पैलेस खोराबर के रामपुर तिराहा में, संस्कृति पब्लिक स्कूल और इंजीनियरिंग कॉलेज के पास, गोरखपुर में है। आने से पहले 099-368-93530 पर कॉल करें या दिशा-निर्देश लिंक देखें।',
    },
    {
      question: 'क्या लॉन में हल्दी या मेहंदी और हॉल में रिसेप्शन हो सकता है?',
      answer:
        'इस तरह के संयोजन पर अक्सर बात होती है। एक ही विज़िट के आसपास दिन का लॉन कार्यक्रम और शाम का इनडोर रिसेप्शन योजना में रखा जा सकता है, पर समय, बदलाव और उपलब्धता की पुष्टि प्रबंधन करता है।',
    },
  ],
};

export function resolveSpacesIndexGuide(language: Language): SpacesHubGuide {
  return language === 'hi' ? hi : en;
}
