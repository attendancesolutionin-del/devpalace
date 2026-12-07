import type { Language } from './language';
import type { EventThemeKey } from './shared/schemas';

export interface EventFaq {
  question: string;
  answer: string;
}

// Visible FAQs for the dedicated celebration routes. Keep answers aligned with
// what the site actually publishes: formats, walkthroughs and direct confirmation.
// Never invent capacity, prices, menus, opening hours or vendor policies.
export const EVENT_FAQS: Partial<Record<EventThemeKey, EventFaq[]>> = {
  wedding: [
    {
      question: 'What should we confirm before booking a wedding date at Dev Palace?',
      answer:
        'Confirm the ceremony timing, the guest flow between the air-conditioned hall and the open-air lawn, the meal style and any vendor coordination you expect. The venue team reviews availability and arrangements directly before a date is treated as confirmed.',
    },
    {
      question: 'Can the wedding ceremony and reception happen at one venue?',
      answer:
        'Dev Palace has both an indoor hall and a celebration lawn, so families often plan more than one function at the address. The exact sequence and handover between spaces depend on your date, guest flow and weather, and are reviewed during the walkthrough.',
    },
    {
      question: 'How are baraat arrival and parking coordinated?',
      answer:
        'Share the expected arrival window and approximate guest range with the venue team. They will explain the entry point and parking coordination for your date rather than relying on a generic online promise, especially if another function is scheduled nearby.',
    },
    {
      question: 'Can we use outside catering or décor vendors?',
      answer:
        'Vendor and catering arrangements are confirmed directly with management because they depend on the function and the agreed setup. The website does not publish fixed packages, so raise this question during your date enquiry or walkthrough.',
    },
  ],
  haldi: [
    {
      question: 'Is the open-air lawn suitable for a daytime Haldi ceremony?',
      answer:
        'The lawn is the natural setting for a morning or afternoon Haldi because it gives guests room to move. Visit at the same hour as your planned function to check shade and comfort, and ask the team about the air-conditioned hall if the weather is uncertain.',
    },
    {
      question: 'Can we host Haldi and Mehndi on consecutive days?',
      answer:
        'That depends on the dates you prefer and what else is booked at the venue. Keeping both daytime functions at one Khorabar address can reduce travel for outstation relatives, but each date must be confirmed separately with the venue team.',
    },
    {
      question: 'What should we plan for older guests during Haldi?',
      answer:
        'Seating, shade and a short route to the dining area matter more than a large stage. Mention how many elders will attend and whether they need to sit close to the entry so the team can suggest a layout for your walkthrough.',
    },
    {
      question: 'Does Dev Palace provide Haldi décor and catering as a fixed package?',
      answer:
        'The website does not list fixed décor or catering packages. Requirements are discussed with management so the arrangement matches your family, guest count and date instead of forcing your ceremony into a template.',
    },
  ],
  mehndi: [
    {
      question: 'How much room do Mehndi artists need at the venue?',
      answer:
        'Artists need seating, a work surface and enough space for guests to wait without blocking the entry. Share the number of artists and an approximate guest count so the layout can be planned around real movement rather than a brochure photograph.',
    },
    {
      question: 'Can the Mehndi ceremony be held indoors?',
      answer:
        'Yes. The air-conditioned indoor hall can host a Mehndi gathering, while the lawn offers a more open daytime feel. The right choice depends on the month, the expected guest list and the seating style you want.',
    },
    {
      question: 'Can food be served during the Mehndi ceremony?',
      answer:
        'Food service can be discussed with the venue team, including whether you prefer a light round of snacks or a fuller meal. Service style is confirmed directly because it affects the seating and dining flow.',
    },
    {
      question: 'Where will guests park during a Mehndi function?',
      answer:
        'Parking coordination is explained for your date and expected headcount. Send the arrival window and guest range in advance so the team can guide drivers and keep the entry clear for artists and family members.',
    },
  ],
  sangeet: [
    {
      question: 'Can the indoor hall handle a Sangeet stage and sound setup?',
      answer:
        'The air-conditioned hall is the usual setting for a Sangeet because it gives the stage, sound and dinner service a controlled room. Share your stage, DJ and sound requirements before the walkthrough so the team can confirm how the layout fits your date.',
    },
    {
      question: 'What is a sensible start time for a Sangeet night?',
      answer:
        'Most Sangeet evenings begin after guests have had time to arrive, with performances followed by dinner. The exact window depends on your family schedule and the venue’s confirmed arrangements, so agree the start and finish directly with the team.',
    },
    {
      question: 'Can dinner follow the Sangeet performances without moving venues?',
      answer:
        'Yes, the dining flow can be planned around the stage programme so guests are not left waiting between the last performance and the meal. Discuss the order with the venue team when you review the space.',
    },
    {
      question: 'Can we host Sangeet and the wedding at one venue?',
      answer:
        'Families often ask about sequencing multiple functions at one address. Availability for both dates, the changeover between setups and the guest flow are confirmed individually rather than assumed from a single enquiry.',
    },
  ],
  anniversary: [
    {
      question: 'Can we host a marriage anniversary or a silver and golden milestone at Dev Palace?',
      answer:
        'Yes — anniversary evenings use the air-conditioned hall for the cake, speeches and dinner, with the open lawn available for greeting and photographs. Share the milestone, the date and an approximate guest count so the team can confirm what fits.',
    },
    {
      question: 'Do we need a full stage programme for an anniversary?',
      answer:
        'No. Most anniversary bookings run on a short programme: a welcome, the cake and garland moment, a few speeches and dinner. The layout is arranged around that instead of a wedding-style stage.',
    },
    {
      question: 'Can elders be seated close to the cake table?',
      answer:
        'Seating is planned with the family. Tell the team which relatives need to be near the cake or the couple, and away from the speakers, so the layout accounts for it before the evening.',
    },
    {
      question: 'How do out-of-town relatives reach the venue?',
      answer:
        'Share the Rampur Tiraha and Sanskriti Public School landmark along with the Deoria Road approach. Mention the arrival window so the team can explain parking and drop-off for your date.',
    },
  ],
  engagement: [
    {
      question: 'Is Dev Palace available for a sagayi or ring ceremony?',
      answer:
        'The air-conditioned hall and the lawn both suit an engagement, depending on the guest count and the time of day. Ring ceremonies are usually shorter than weddings, so share your preferred slot and the team will confirm availability.',
    },
    {
      question: 'Can we host the roka and the engagement on the same day?',
      answer:
        'Sequencing two functions on one date depends on the timings and the changeover between setups. Mention both in your enquiry rather than assuming they can run back to back.',
    },
    {
      question: 'How is the seating arranged for both families?',
      answer:
        'The stage, the couple’s seating and the family seating are planned together so both sides can see the ring exchange. Tell the team the approximate split between the two families when you enquire.',
    },
    {
      question: 'Can the engagement be followed by lunch or dinner at the venue?',
      answer:
        'Yes, a meal is normally part of the booking. Whether it is served seated or as a buffet, and when the counter opens, is confirmed directly with management for your date.',
    },
  ],
  party: [
    {
      question: 'What kinds of parties can be booked at Dev Palace?',
      answer:
        'Kitty parties, reunions, farewell dinners and family get-togethers are the usual formats, alongside birthdays and anniversaries. Tell the team the occasion and the group size so they can suggest the hall or the lawn.',
    },
    {
      question: 'Is there a minimum or maximum guest count for a party booking?',
      answer:
        'Group size affects which space and layout work best. The website does not publish fixed counts, so share your expected number and the team will confirm what the venue can hold for your date.',
    },
    {
      question: 'Can we play music or run games during the party?',
      answer:
        'Music and games are common at these bookings. The volume, timing and any sound restrictions are confirmed with management, since they depend on the neighbouring bookings on the same evening.',
    },
    {
      question: 'How long can a get-together run?',
      answer:
        'Timings are confirmed for your date rather than published as a fixed slot. Mention whether you need an afternoon, an evening or a longer booking when you enquire.',
    },
  ],
  birthday: [
    {
      question: 'Can we host a child’s birthday and a family dinner at Dev Palace?',
      answer:
        'The indoor hall and lawn can support a family birthday gathering, with the layout depending on the number of guests and whether the meal is seated or buffet-style. Share the age group and guest mix so the team can suggest a comfortable format.',
    },
    {
      question: 'Is the lawn available for a daytime birthday party?',
      answer:
        'The open-air lawn is a natural choice for a daytime party, subject to the weather and date. Ask about shade and an indoor backup during your visit so the plan still works if the forecast changes.',
    },
    {
      question: 'Can we bring our own cake or outside food?',
      answer:
        'Cake and outside food arrangements are confirmed directly with management because they depend on the agreed setup. The website does not publish a one-size-fits-all food policy, so include this question in your enquiry.',
    },
    {
      question: 'How should guests be guided for drop-off and parking?',
      answer:
        'Use the Rampur Tiraha and Sanskriti Public School landmark when sharing directions. Tell the venue team your arrival window and guest count so they can explain parking coordination for the date.',
    },
  ],
};

// Hindi answers follow the same facts as the English set. They are written for
// family readers rather than translated line by line, so numbers, policies and
// verification limits stay identical.
export const EVENT_FAQS_HI: Partial<Record<EventThemeKey, EventFaq[]>> = {
  wedding: [
    {
      question: 'देव पैलेस में शादी की तारीख पक्की करने से पहले क्या-क्या तय करना चाहिए?',
      answer:
        'रस्म का समय, एयर-कंडीशन्ड हॉल और खुले लॉन के बीच मेहमानों की आवाजाही, भोजन की शैली और वेंडर व्यवस्था — ये सब पहले साफ़ कर लें। तारीख को पक्का मानने से पहले देव पैलेस टीम उपलब्धता और व्यवस्थाओं की समीक्षा सीधे करती है।',
    },
    {
      question: 'क्या विवाह और स्वागत समारोह एक ही वेन्यू में हो सकते हैं?',
      answer:
        'देव पैलेस में इनडोर हॉल और उत्सव लॉन दोनों हैं, इसलिए परिवार अक्सर एक ही पते पर एक से ज़्यादा समारोह की योजना बनाते हैं। क्रम और दोनों जगहों के बीच बदलाव आपकी तारीख, मेहमानों की संख्या और मौसम पर निर्भर करते हैं — इन्हें वेन्यू विज़िट के दौरान देखा जाता है।',
    },
    {
      question: 'बारात के आगमन और पार्किंग की व्यवस्था कैसे होती है?',
      answer:
        'अनुमानित आगमन समय और मेहमानों की संख्या टीम को पहले बताएँ। टीम आपकी तारीख के हिसाब से प्रवेश और पार्किंग की व्यवस्था समझाएगी, किसी सामान्य वेबसाइट वादे के आधार पर नहीं — खासकर तब, जब पास में कोई दूसरा कार्यक्रम भी निर्धारित हो।',
    },
    {
      question: 'क्या बाहर के कैटरर या सजावट वेंडर लाए जा सकते हैं?',
      answer:
        'वेंडर और खानपान की व्यवस्था सीधे प्रबंधन से तय होती है, क्योंकि यह समारोह और तय सेटअप पर निर्भर करती है। वेबसाइट पर कोई तय पैकेज नहीं दिया गया है, इसलिए यह सवाल तारीख की पूछताछ या वेन्यू विज़िट के समय ज़रूर पूछें।',
    },
  ],
  haldi: [
    {
      question: 'क्या खुला लॉन दिन की हल्दी के लिए उपयुक्त है?',
      answer:
        'सुबह या दोपहर की हल्दी के लिए लॉन स्वाभाविक जगह है, क्योंकि मेहमानों को चलने-फिरने की जगह मिलती है। अपने समारोह के समय पर वेन्यू देखें, ताकि छाया और आराम का अंदाज़ा हो सके; मौसम अनिश्चित हो तो टीम से एयर-कंडीशन्ड हॉल के बारे में भी पूछें।',
    },
    {
      question: 'क्या हल्दी और मेहंदी लगातार दिनों में की जा सकती हैं?',
      answer:
        'यह आपकी पसंदीदा तारीखों और वेन्यू पर पहले से हुई बुकिंग पर निर्भर करता है। दोनों दिन के समारोह एक ही खोराबर पते पर करने से बाहर से आए रिश्तेदारों की यात्रा कम हो सकती है, लेकिन हर तारीख की पुष्टि टीम से अलग से करानी होगी।',
    },
    {
      question: 'हल्दी के दौरान बड़े मेहमानों के लिए क्या ध्यान रखना चाहिए?',
      answer:
        'बड़ा स्टेज बनाने से ज़्यादा बैठक, छाया और भोजन तक छोटा रास्ता मायने रखता है। बड़ों की संख्या और यह बताएँ कि उन्हें प्रवेश के पास बैठना है या नहीं, ताकि टीम वेन्यू विज़िट के लिए उपयुक्त लेआउट सुझा सके।',
    },
    {
      question: 'क्या देव पैलेस हल्दी की सजावट और खानपान का तय पैकेज देता है?',
      answer:
        'वेबसाइट पर सजावट या खानपान का कोई तय पैकेज नहीं दिया गया है। ज़रूरतें प्रबंधन से चर्चा करके तय होती हैं, ताकि व्यवस्था आपके परिवार, मेहमानों की संख्या और तारीख के हिसाब से बने — किसी एक तय ढाँचे में समारोह न समेटा जाए।',
    },
  ],
  mehndi: [
    {
      question: 'वेन्यू में मेहंदी कलाकारों को कितनी जगह चाहिए?',
      answer:
        'कलाकारों को बैठने की जगह, स्थिर मेज़ और इतनी जगह चाहिए कि मेहमान इंतज़ार करते हुए प्रवेश न रोकें। कलाकारों की संख्या और अनुमानित मेहमान बताएँ, ताकि लेआउट वास्तविक आवाजाही को देखकर बने, किसी ब्रोशर की तस्वीर से नहीं।',
    },
    {
      question: 'क्या मेहंदी समारोह इनडोर किया जा सकता है?',
      answer:
        'हाँ। एयर-कंडीशन्ड इनडोर हॉल में मेहंदी की महफ़िल हो सकती है, जबकि लॉन दिन का खुला माहौल देता है। सही विकल्प महीने, अनुमानित मेहमानों और आपकी पसंदीदा बैठक पर निर्भर करता है।',
    },
    {
      question: 'क्या मेहंदी के दौरान खाना परोसा जा सकता है?',
      answer:
        'खानपान की व्यवस्था टीम से चर्चा करके तय की जा सकती है — हल्के स्नैक्स चाहिए या पूरा भोज। परोसने की शैली सीधे टीम से तय होती है, क्योंकि यह बैठक और भोजन की आवाजाही को प्रभावित करती है।',
    },
    {
      question: 'मेहंदी समारोह में मेहमान कहाँ पार्क करेंगे?',
      answer:
        'पार्किंग की व्यवस्था आपकी तारीख और अनुमानित मेहमानों के हिसाब से समझाई जाती है। आगमन का समय और मेहमानों की संख्या पहले भेजें, ताकि टीम वाहनों को दिशा दे सके और प्रवेश कलाकारों तथा परिवार के लिए खुला रहे।',
    },
  ],
  sangeet: [
    {
      question: 'क्या इनडोर हॉल में संगीत का स्टेज और आवाज़ की व्यवस्था हो सकती है?',
      answer:
        'संगीत की शाम आमतौर पर एयर-कंडीशन्ड हॉल में होती है, क्योंकि स्टेज, आवाज़ और भोजन को एक नियंत्रित कमरा मिलता है। वेन्यू विज़िट से पहले अपनी स्टेज, DJ और आवाज़ की ज़रूरतें बताएँ, ताकि टीम बता सके कि लेआउट आपकी तारीख पर कैसे फिट होगा।',
    },
    {
      question: 'संगीत की रात शुरू करने का उपयुक्त समय क्या है?',
      answer:
        'ज़्यादातर संगीत संध्याएँ मेहमानों के आने के बाद शुरू होती हैं और प्रस्तुतियों के बाद भोजन चलता है। सटीक समय आपके परिवार के कार्यक्रम और वेन्यू की पुष्ट व्यवस्था पर निर्भर करता है, इसलिए शुरू और समाप्ति का समय सीधे टीम से तय करें।',
    },
    {
      question: 'क्या संगीत प्रस्तुतियों के बाद वेन्यू बदले बिना भोजन हो सकता है?',
      answer:
        'हाँ, भोजन की आवाजाही स्टेज कार्यक्रम के आसपास योजना बनाकर रखी जा सकती है, ताकि आख़िरी प्रस्तुति और भोजन के बीच मेहमान इंतज़ार में न रहें। वेन्यू देखते समय टीम से क्रम पर चर्चा करें।',
    },
    {
      question: 'क्या संगीत और शादी एक ही वेन्यू में हो सकते हैं?',
      answer:
        'परिवार अक्सर एक ही पते पर कई समारोहों का क्रम पूछते हैं। दोनों तारीखों की उपलब्धता, सेटअप बदलने का समय और मेहमानों की आवाजाही की पुष्टि अलग-अलग की जाती है — एक पूछताछ से मान नहीं लिया जाता।',
    },
  ],
  anniversary: [
    {
      question: 'क्या देव पैलेस में शादी की वर्षगाँठ या रजत-स्वर्ण अवसर हो सकता है?',
      answer:
        'हाँ — वर्षगाँठ की शाम केक, भाषण और भोजन के लिए एयर-कंडीशन्ड हॉल में होती है, और स्वागत व तस्वीरों के लिए खुला लॉन उपलब्ध रहता है। अवसर, तारीख और अनुमानित मेहमान संख्या बताएँ ताकि टीम पुष्टि कर सके।',
    },
    {
      question: 'क्या वर्षगाँठ के लिए पूरा मंच कार्यक्रम ज़रूरी है?',
      answer:
        'नहीं। ज़्यादातर वर्षगाँठ बुकिंग छोटे कार्यक्रम में चलती हैं — स्वागत, केक और वरमाला, कुछ भाषण और भोजन। लेआउट उसी के हिसाब से बनता है, शादी जैसे स्टेज के हिसाब से नहीं।',
    },
    {
      question: 'क्या बड़ों को केक टेबल के पास बैठाया जा सकता है?',
      answer:
        'बैठक परिवार के साथ तय होती है। टीम को बताएँ कि किन रिश्तेदारों को केक या जोड़े के पास और स्पीकर से दूर बैठना है, ताकि शाम से पहले लेआउट में यह शामिल हो।',
    },
    {
      question: 'बाहर से आने वाले रिश्तेदार वेन्यू तक कैसे पहुँचें?',
      answer:
        'रामपुर तिराहा और संस्कृति पब्लिक स्कूल का लैंडमार्क तथा देवरिया रोड का रास्ता साझा करें। आगमन का समय बताएँ ताकि टीम आपकी तारीख के लिए पार्किंग और ड्रॉप-ऑफ समझा सके।',
    },
  ],
  engagement: [
    {
      question: 'क्या देव पैलेस में सगाई या रिंग सेरेमनी हो सकती है?',
      answer:
        'एयर-कंडीशन्ड हॉल और लॉन — दोनों सगाई के लिए उपयुक्त हैं, जो मेहमानों की संख्या और दिन के समय पर निर्भर करता है। रिंग सेरेमनी आमतौर पर शादी से छोटी होती है, इसलिए अपना समय बताएँ और टीम उपलब्धता की पुष्टि करेगी।',
    },
    {
      question: 'क्या रोका और सगाई एक ही दिन हो सकते हैं?',
      answer:
        'एक ही तारीख पर दो कार्यक्रमों का क्रम समय और सेटअप बदलने पर निर्भर करता है। दोनों को पूछताछ में बताएँ, यह मानकर न चलें कि वे लगातार हो सकते हैं।',
    },
    {
      question: 'दोनों परिवारों के लिए बैठक कैसे तय होती है?',
      answer:
        'स्टेज, जोड़े की बैठक और पारिवारिक बैठक साथ तय की जाती हैं ताकि दोनों पक्ष रिंग एक्सचेंज देख सकें। पूछताछ के समय दोनों परिवारों का अनुमानित अनुपात बताएँ।',
    },
    {
      question: 'क्या सगाई के बाद वेन्यू पर भोजन हो सकता है?',
      answer:
        'हाँ, भोजन आमतौर पर बुकिंग का हिस्सा होता है। बैठकर परोसा जाएगा या बुफ़े में, और काउंटर कब खुलेगा — यह आपकी तारीख के लिए सीधे प्रबंधन से तय होता है।',
    },
  ],
  party: [
    {
      question: 'देव पैलेस में किस तरह की पार्टियाँ बुक हो सकती हैं?',
      answer:
        'किटी पार्टी, रियूनियन, विदाई डिनर और पारिवारिक मिलन सामान्य प्रारूप हैं, साथ में जन्मदिन और वर्षगाँठ। अवसर और समूह की संख्या बताएँ, टीम हॉल या लॉन सुझाएगी।',
    },
    {
      question: 'पार्टी बुकिंग के लिए मेहमानों की न्यूनतम या अधिकतम संख्या है?',
      answer:
        'समूह की संख्या तय करती है कि कौन-सी जगह और लेआउट बेहतर रहेगा। वेबसाइट पर तय संख्या नहीं दी गई, इसलिए अपेक्षित संख्या बताएँ और टीम आपकी तारीख के लिए पुष्टि करेगी।',
    },
    {
      question: 'क्या पार्टी में संगीत या खेल हो सकते हैं?',
      answer:
        'इन बुकिंग में संगीत और खेल आम हैं। आवाज़, समय और ध्वनि संबंधी नियम प्रबंधन से तय होते हैं, क्योंकि वे उसी शाम की अन्य बुकिंग पर निर्भर करते हैं।',
    },
    {
      question: 'मिलन समारोह कितनी देर चल सकता है?',
      answer:
        'समय आपकी तारीख के लिए तय होता है, तय स्लॉट के रूप में प्रकाशित नहीं। पूछताछ के समय बताएँ कि दोपहर, शाम या लंबी बुकिंग चाहिए।',
    },
  ],
  birthday: [
    {
      question: 'क्या बच्चों का जन्मदिन और पारिवारिक भोजन देव पैलेस में हो सकता है?',
      answer:
        'इनडोर हॉल और लॉन में पारिवारिक जन्मदिन हो सकता है; लेआउट मेहमानों की संख्या और यह बात पर निर्भर करता है कि भोजन बैठकर होगा या बुफ़े में। बच्चों की उम्र और मेहमानों की मिली-जुली संख्या बताएँ, ताकि टीम सहज प्रारूप सुझा सके।',
    },
    {
      question: 'क्या दिन के जन्मदिन समारोह के लिए लॉन मिल सकता है?',
      answer:
        'खुला लॉन दिन के समारोह के लिए स्वाभाविक विकल्प है, जो मौसम और तारीख पर निर्भर करता है। विज़िट के समय छाया और इनडोर बैकअप के बारे में पूछें, ताकि मौसम बदलने पर भी योजना काम करे।',
    },
    {
      question: 'क्या हम अपना केक या बाहर का खाना ला सकते हैं?',
      answer:
        'केक और बाहर के खाने की व्यवस्था सीधे प्रबंधन से तय होती है, क्योंकि यह तय सेटअप पर निर्भर करती है। वेबसाइट पर सबके लिए एक जैसा खानपान नियम नहीं दिया गया, इसलिए यह सवाल अपनी पूछताछ में शामिल करें।',
    },
    {
      question: 'मेहमानों को घर छोड़ने और पार्किंग के लिए कैसे मार्गदर्शन दें?',
      answer:
        'पता बताते समय रामपुर तिराहा और संस्कृति पब्लिक स्कूल का लैंडमार्क इस्तेमाल करें। आगमन का समय और मेहमानों की संख्या टीम को बताएँ, ताकि वे उस तारीख के लिए पार्किंग व्यवस्था समझा सकें।',
    },
  ],
};

export function resolveEventFaqs(themeKey: EventThemeKey, language: Language = 'en'): EventFaq[] {
  const source = language === 'hi' ? EVENT_FAQS_HI : EVENT_FAQS;
  return source[themeKey] ?? [];
}

