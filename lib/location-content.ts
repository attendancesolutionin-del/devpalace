export interface LocationFaq {
  question: string;
  answer: string;
}

export interface LocationSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export const KHORABAR_GUIDE = {
  path: '/banquet-hall-in-khorabar-gorakhpur',
  eyebrow: 'LOCAL VENUE GUIDE · RAMPUR TIRAHA',
  title: 'Banquet Hall in Khorabar, Gorakhpur',
  description:
    'A practical local guide to Dev Palace — a banquet hall and open-air celebration venue near Rampur Tiraha, Khorabar, Gorakhpur, hosting weddings and family functions since 2005.',
  intro: [
    'If you are searching for a banquet hall near you in Gorakhpur, Khorabar is one of the most frequently considered neighbourhoods. Dev Palace sits at Rampur Tiraha, beside the Sanskriti Public School & Engineering College landmark, and has hosted weddings, receptions and family functions here since 2005.',
    'This guide explains where the venue is, which celebrations it is set up for, how outstation guests can describe the location, and the questions worth asking before you confirm a date. It is written for families comparing venues in Khorabar, Deoria Road and the wider Gorakhpur city area.',
  ],
  sections: [
    {
      heading: 'Where Dev Palace sits in Khorabar',
      paragraphs: [
        'The venue is on the Khorabar side of Gorakhpur, close to Rampur Tiraha and the Sanskriti Public School & Engineering College campus. Because street numbering is not reliable for every driver, the landmark is the simplest way to explain the final approach to guests, cab drivers and baraat coordinators.',
        'Use the Google Maps directions link on this page for the venue search, and share the same landmark with anyone travelling separately. If your function includes a large arrival, ask the venue team to confirm the entry point and parking coordination for your date.',
      ],
      bullets: [
        'Neighbourhood: Khorabar, Gorakhpur, Uttar Pradesh',
        'Landmark: near Sanskriti Public School & Engineering College, Rampur Tiraha',
        'Corridor reference: the Deoria Road side of the city',
        'Best navigation: Google Maps search plus the landmark, not a street number',
      ],
    },
    {
      heading: 'Which celebrations fit this venue',
      paragraphs: [
        'Dev Palace offers two celebration formats: an air-conditioned indoor banquet hall and an open-air lawn. Wedding ceremonies and receptions usually need the formal indoor layout, while Haldi and Mehndi tend to use the lawn during daylight. Sangeet evenings, birthdays and anniversary dinners can be planned in either format depending on the guest list.',
        'The venue does not publish fixed capacity numbers, menus or package prices because those details change with the function and the date. That is not a gap in information — it is a deliberate choice to avoid promising something the team cannot guarantee before reviewing your celebration.',
      ],
      bullets: [
        'Wedding and marriage ceremonies, plus reception dinners',
        'Haldi and Mehndi daytime gatherings with an indoor fallback',
        'Sangeet nights, engagement functions and anniversary celebrations',
        'Birthday parties and family milestone dinners',
      ],
    },
    {
      heading: 'A short checklist before you book a Khorabar venue',
      paragraphs: [
        'Visit at the same time of day as your function if possible, so you can judge light, heat and traffic. Ask how the space is handed over between functions, what time vendors can begin setup, and whether your preferred caterer or decorator is allowed. Confirm parking and entry arrangements in writing rather than relying on a phone memory.',
        'Finally, compare the total experience rather than a single headline rate: travel for outstation guests, elder comfort, weather backup, and the venue team’s responsiveness all affect the day. A short walkthrough usually answers more than a brochure.',
      ],
      bullets: [
        'See the space at the same time of day as your function',
        'Confirm setup windows and vendor rules before paying any advance',
        'Ask about parking, entry and baraat coordination for your date',
        'Get the final arrangements in one written summary',
      ],
    },
  ],
  faqs: [
    {
      question: 'Which banquet halls are near Rampur Tiraha in Gorakhpur?',
      answer:
        'Dev Palace is a banquet hall at Rampur Tiraha in Khorabar, near Sanskriti Public School & Engineering College. Use the landmark and the Google Maps directions link rather than a street number, and call the venue before visiting.',
    },
    {
      question: 'Is Dev Palace also a marriage hall?',
      answer:
        'Dev Palace hosts wedding ceremonies, receptions and related functions such as Haldi, Mehndi and Sangeet in its indoor hall and open-air lawn. It is a banquet venue, not a marriage registration office; ceremony arrangements are confirmed directly with management.',
    },
    {
      question: 'How should outstation guests describe the venue location?',
      answer:
        'Share the landmark — Dev Palace, Rampur Tiraha, Khorabar, near Sanskriti Public School & Engineering College, Gorakhpur. The venue team can confirm the final entry point and parking coordination when your date is reviewed.',
    },
    {
      question: 'Can we visit Dev Palace before booking a date?',
      answer:
        'Yes. A date enquiry is followed by an in-person walkthrough when the space is available. Send two or three preferred dates through the enquiry form or call the displayed number so the team can schedule your visit.',
    },
    {
      question: 'Does the website list banquet hall prices or guest capacity?',
      answer:
        'No. Pricing, guest capacity, menus and décor arrangements depend on the function and the date, so they are discussed directly with management instead of being published as fixed online packages.',
    },
    {
      question: 'Which celebrations can be hosted at Dev Palace?',
      answer:
        'Weddings and receptions, Haldi, Mehndi, Sangeet nights, birthdays, engagements and family milestone functions. Tell the team the format you have in mind so they can confirm the right space for your preferred date.',
    },
  ] satisfies LocationFaq[],
};

export const KHORABAR_FAQS: LocationFaq[] = KHORABAR_GUIDE.faqs;
