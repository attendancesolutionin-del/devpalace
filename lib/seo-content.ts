import type { PublicSiteBootstrap } from './shared/schemas';

export interface DeepContentPoint {
  title: string;
  body: string;
}

export interface DeepContentSection {
  heading: string;
  paragraphs: string[];
  points: DeepContentPoint[];
}

export interface DeepContentRelated {
  label: string;
  href: string;
  note: string;
}

export interface DeepContent {
  eyebrow: string;
  heading: string;
  intro: string;
  sections: DeepContentSection[];
  related: DeepContentRelated[];
}

const CONTENT: Record<string, DeepContent> = {
  '/': {
    eyebrow: 'LOCAL VENUE GUIDE · KHORABAR, GORAKHPUR',
    heading: 'What families usually ask before booking a banquet hall in Gorakhpur',
    intro:
      'Dev Palace sits at Rampur Tiraha in Khorabar, near Sanskriti Public School & Engineering College, and has been hosting weddings and family functions since 2005. If you are planning a wedding, reception or family celebration, this page explains the two spaces, what we host, and how a date enquiry actually works.',
    sections: [
      {
        heading: 'Indoor hall, open-air lawn, or both',
        paragraphs: [
          'The venue has an air-conditioned indoor banquet hall and an open-air celebration lawn. Most families choose based on the time of day and season. A climate-controlled hall keeps elders comfortable through a long summer evening, while the lawn gives a daytime Haldi or Mehndi room to breathe. Both are toured in person before a date is discussed further.',
        ],
        points: [
          {
            title: 'AC hall for year-round comfort',
            body: 'An enclosed, climate-controlled option for summer afternoons, monsoon contingency and late-evening functions.',
          },
          {
            title: 'Lawn for open-sky rituals',
            body: 'Daylight and open movement for Haldi, Mehndi and evening receptions, subject to weather and the confirmed date.',
          },
          {
            title: 'One address for the full sequence',
            body: 'Many families host more than one function. Ask management how the spaces can be planned across your preferred dates.',
          },
        ],
      },
      {
        heading: 'How a Dev Palace booking enquiry works',
        paragraphs: [
          'The website form is an enquiry, not an online reservation. Share two or three preferred dates, the function type and an approximate guest range, and the team will confirm availability and the next steps directly. Where a detail is still pending verification on this site, we would rather you ask than assume — parking coordination, timing windows and catering policy are all confirmed in conversation.',
        ],
        points: [
          {
            title: 'Start with date options',
            body: 'Two or three possible dates give the team room to suggest the hall or the lawn without forcing your celebration into one slot.',
          },
          {
            title: 'Describe the guest flow',
            body: 'Mention whether the function is a seated meal, a standing reception, or a daytime ritual with frequent movement.',
          },
          {
            title: 'Confirm everything directly',
            body: 'Availability, arrangements and commercial terms are handled by the venue team — not promised by a form submission.',
          },
        ],
      },
      {
        heading: 'Choosing between a marriage hall and a banquet hall in Gorakhpur',
        paragraphs: [
          'Families in Gorakhpur use “marriage hall” and “banquet hall” for much the same practical needs: a place for the baraat to arrive, a stage for jaimala, a dining route that does not collide with elder seating, and a quiet space for late-night pheras. Dev Palace is planned as a banquet venue, so the hall and the lawn are arranged around your ritual order rather than a fixed template.',
          'When you compare a marriage hall with a banquet hall in Gorakhpur, ask where the procession pauses, how the dinner queue moves, and whether the pheras can continue after the reception. The air-conditioned hall handles the late hours and summer heat; the lawn gives photographs and the baraat room to breathe. The team confirms which combination works for your date instead of promising a package online.',
        ],
        points: [
          {
            title: 'Marriage hall in Khorabar',
            body: 'One address near Rampur Tiraha is easy to describe to outstation relatives, baraat drivers and vendors.',
          },
          {
            title: 'Wedding venue with a lawn',
            body: 'The open-air lawn carries the baraat, jaimala photographs and daytime rituals while the hall stays ready for dining.',
          },
          {
            title: 'Evening reception',
            body: 'Dinner zones and stage seating are reviewed together so a long guest list does not crowd the pheras.',
          },
        ],
      },
    ],
    related: [
      {
        label: 'Banquet spaces',
        href: '/banquet-spaces',
        note: 'Compare the AC hall and the open-air lawn before your visit.',
      },
      {
        label: 'Wedding venue in Gorakhpur',
        href: '/wedding-venue-in-gorakhpur',
        note: 'How the marriage ceremony and reception sequence works here.',
      },
      {
        label: 'Directions and contact',
        href: '/contact',
        note: 'Phone number, landmark guidance and Google Maps directions.',
      },
      {
        label: 'Banquet hall near Rampur Tiraha, Khorabar',
        href: '/banquet-hall-in-khorabar-gorakhpur',
        note: 'A local location guide for guests arriving through Deoria Road and Rampur Tiraha.',
      },
    ],
  },
  '/about': {
    eyebrow: 'A KHORABAR VENUE SINCE 2005',
    heading: 'A family venue in Gorakhpur that still answers the phone',
    intro:
      'Dev Palace has been part of celebrations in Khorabar and Gorakhpur since 2005. The venue is managed directly by the owner’s team, which is why enquiries here tend to end in a conversation rather than an automated booking.',
    sections: [
      {
        heading: 'Owner-led enquiries, not a call centre',
        paragraphs: [
          'Wedding dates, guest movement and family expectations are easier to settle with the people who run the venue. Our process is deliberately simple: you send an enquiry, the team reviews the date, and you are invited for a walkthrough when the space is available. That conversation covers the details this website cannot responsibly fix in advance.',
        ],
        points: [
          {
            title: 'Direct management contact',
            body: 'Availability and arrangements are confirmed by the venue team, with no third-party booking layer.',
          },
          {
            title: 'Long local history',
            body: 'Hosting weddings, receptions and family milestones in the same Khorabar neighbourhood since 2005.',
          },
          {
            title: 'Clear information boundaries',
            body: 'Details that are unverified are marked as such rather than published as fixed packages.',
          },
        ],
      },
      {
        heading: 'What this venue is — and is not',
        paragraphs: [
          'Dev Palace is a banquet venue with an indoor hall and an open-air lawn, located near Sanskriti Public School & Engineering College, Rampur Tiraha. It is not a hotel or a resort, and the website does not publish room tariffs, fixed menus or guaranteed package prices because those depend on the date and the function. Families who prefer a straightforward venue visit over a sales funnel are the ones who settle in best here.',
        ],
        points: [
          {
            title: 'One clear location',
            body: 'Rampur Tiraha, Khorabar, Gorakhpur — easy to describe to outstation guests and baraat drivers.',
          },
          {
            title: 'Two celebration formats',
            body: 'An enclosed air-conditioned hall and an open-air lawn, each suited to different functions.',
          },
          {
            title: 'No invented promises',
            body: 'Pricing, capacity and decoration details are discussed with management, not published as generic claims.',
          },
        ],
      },
    ],
    related: [
      { label: 'Banquet spaces', href: '/banquet-spaces', note: 'See how the hall and lawn differ in practice.' },
      { label: 'Facilities', href: '/facilities', note: 'What is confirmed today and what changes with your date.' },
      { label: 'Send an enquiry', href: '/book-now', note: 'Share your preferred date and celebration type.' },
    ],
  },
  '/banquet-spaces': {
    eyebrow: 'CHOOSING A SPACE · KHORABAR',
    heading: 'AC banquet hall or open-air lawn? Start with the ceremony, not the décor',
    intro:
      'Both spaces are at the same Khorabar address, but they solve different problems. The indoor hall controls temperature; the lawn controls atmosphere. The right choice usually becomes obvious once you describe the ritual and the guest list.',
    sections: [
      {
        heading: 'When the indoor hall fits better',
        paragraphs: [
          'The air-conditioned hall is the safer option for summer afternoons, long winter evenings and functions where elderly relatives need to sit comfortably for hours. It also gives you a fallback when the weather is uncertain. Sound, lighting and dining movement stay contained, which helps when the schedule is tight.',
        ],
        points: [
          {
            title: 'Temperature-sensitive guests',
            body: 'Comfortable for elders, young children and guests who prefer an enclosed space.',
          },
          {
            title: 'Formal evenings',
            body: 'A controlled setting for receptions, engagement dinners and family milestone functions.',
          },
          {
            title: 'Weather-independent',
            body: 'A sensible contingency plan for monsoon or an unpredictable forecast.',
          },
        ],
      },
      {
        heading: 'When the lawn earns its place',
        paragraphs: [
          'The open-air celebration lawn works best for daytime Haldi and Mehndi gatherings and for evening receptions where guests move between photographs, food and conversation. Natural light is a real advantage for daytime photography. The trade-off is that any outdoor function needs a weather conversation with the venue team when the date is confirmed.',
        ],
        points: [
          {
            title: 'Daytime rituals',
            body: 'Open sky and natural light for Haldi, Mehndi and informal family gatherings.',
          },
          {
            title: 'Movement-heavy functions',
            body: 'Room for guests to walk, take photographs and gather without feeling contained.',
          },
          {
            title: 'Evening atmosphere',
            body: 'A lawn setting for receptions and milestone dinners, planned around the confirmed date.',
          },
        ],
      },
    ],
    related: [
      { label: 'Air-conditioned banquet hall', href: '/banquet-spaces/ac-banquet-hall', note: 'Interior setting, layout and enquiry details.' },
      { label: 'Open-air celebration lawn', href: '/banquet-spaces/open-air-lawn', note: 'Outdoor setting and how to plan around weather.' },
      { label: 'Celebration planning', href: '/events', note: 'Match Haldi, Mehndi, Sangeet and wedding functions to a space.' },
    ],
  },
  '/events': {
    eyebrow: 'CELEBRATION SEQUENCES',
    heading: 'Planning more than one function? Sequence them at one Khorabar address',
    intro:
      'A wedding week rarely uses one format. Haldi happens in daylight, Mehndi needs seating clusters, Sangeet needs a stage and dinner, and the wedding itself needs a formal layout. Keeping the family at one venue cuts travel and coordination for every guest.',
    sections: [
      {
        heading: 'A sensible order for the week',
        paragraphs: [
          'Most families begin with the lighter daytime rituals and save the larger evening functions for later in the week. If Haldi and Mehndi fall on consecutive days, the lawn can carry the informal atmosphere while the hall handles the Sangeet or reception. The venue team can review the sequence against available dates rather than committing to a template.',
        ],
        points: [
          {
            title: 'Daytime first',
            body: 'Haldi and Mehndi suit open, well-lit spaces and shorter guest visits.',
          },
          {
            title: 'Evening focus',
            body: 'Sangeet, engagement and reception functions benefit from controlled sound and a seated dining plan.',
          },
          {
            title: 'One point of contact',
            body: 'A single venue team can coordinate entry, timing and space changes across functions.',
          },
        ],
      },
      {
        heading: 'What to confirm before locking dates',
        paragraphs: [
          'Ask how the space will be handed over between functions, whether both formats are available on your dates, and how guest arrival will be managed if two events sit close together. These answers matter more than a brochure. The dedicated celebration pages below explain the format-specific details.',
        ],
        points: [
          {
            title: 'Handover timing',
            body: 'Confirm how much time sits between a morning ritual and an evening function.',
          },
          {
            title: 'Guest arrival flow',
            body: 'Discuss baraat entry, parking coordination and the route guests will use to reach the hall or lawn.',
          },
          {
            title: 'Catering policy',
            body: 'Clarify dietary preferences, service style and vendor rules directly with management.',
          },
        ],
      },
    ],
    related: [
      { label: 'Wedding & marriage ceremonies', href: '/wedding-venue-in-gorakhpur', note: 'The main ceremony and reception planning guide.' },
      { label: 'Haldi ceremony', href: '/haldi-ceremony-in-gorakhpur', note: 'Daylight rituals and a weather-safe backup.' },
      { label: 'Mehndi ceremony', href: '/mehndi-ceremony-in-gorakhpur', note: 'Courtyard seating and daytime guest flow.' },
      { label: 'Sangeet night', href: '/sangeet-night-in-gorakhpur', note: 'Stage, sound and dinner planning.' },
    ],
  },
};

CONTENT['/gallery'] = {
  eyebrow: 'READING THE GALLERY',
  heading: 'How to use these banquet hall photos before your walkthrough',
  intro:
    'Photographs are useful for comparing layout, light and seating style — not for promising an exact décor setup. Some images on this site are clearly marked as illustrative previews while owner photography is updated, so treat them as a starting point for your visit.',
  sections: [
    {
      heading: 'What the images help you compare',
      paragraphs: [
        'The gallery separates indoor hall references from open-air lawn references, along with ceremony and dining setups. Use it to decide which format you want to see first, and note the details you want clarified when you arrive — stage position, dining movement, photography light and where elders will sit.',
      ],
      points: [
        { title: 'Hall references', body: 'Interior dining layouts and the enclosed, climate-controlled format.' },
        { title: 'Lawn references', body: 'Open-sky seating, evening lighting and daytime ritual settings.' },
        { title: 'Source honesty', body: 'Illustrative previews are labelled so families do not mistake them for a confirmed décor package.' },
      ],
    },
    {
      heading: 'What a photo cannot confirm',
      paragraphs: [
        'Capacity, pricing, catering arrangements and current décor inventory change with the date and the vendor. A photograph cannot answer those questions, and we do not want a gallery to imply otherwise. Ask for a walkthrough and confirm the details that affect your family’s comfort and budget directly with the venue team.',
      ],
      points: [
        { title: 'Current setup', body: 'Confirm what is in place for your specific date, not what an old photo shows.' },
        { title: 'Guest comfort', body: 'Check seating, access and weather plans in person.' },
        { title: 'Catering and décor', body: 'Discuss vendor rules, menus and décor responsibility with management.' },
      ],
    },
  ],
  related: [
    { label: 'Banquet spaces', href: '/banquet-spaces', note: 'Compare the two formats the gallery represents.' },
    { label: 'Facilities', href: '/facilities', note: 'Confirmed amenities and details to verify.' },
    { label: 'Plan a visit', href: '/book-now', note: 'Send your date and see the venue in person.' },
  ],
};

CONTENT['/facilities'] = {
  eyebrow: 'FACILITIES & WHAT TO VERIFY',
  heading: 'What is already confirmed, and what changes with your celebration date',
  intro:
    'A facilities list is only useful if it separates verified details from assumptions. On this site, the venue location and walkthrough availability are confirmed; comfort features are marked pending verification until management signs them off.',
  sections: [
    {
      heading: 'Details you can rely on today',
      paragraphs: [
        'Dev Palace is located near Sanskriti Public School & Engineering College at Rampur Tiraha, Khorabar, Gorakhpur. Prospective families can schedule an in-person walkthrough after sending a date enquiry. Those two facts are stable enough to plan around and are reflected in the venue’s structured data.',
      ],
      points: [
        { title: 'Recognisable landmark', body: 'Rampur Tiraha, Khorabar — straightforward to share with guests and drivers.' },
        { title: 'Walkthrough by arrangement', body: 'A site visit follows an enquiry so the team can give you proper attention.' },
        { title: 'Two venue formats', body: 'An indoor air-conditioned hall and an open-air lawn, subject to date availability.' },
      ],
    },
    {
      heading: 'Details that need a conversation',
      paragraphs: [
        'Parking coordination, entry access for a baraat, timing windows, catering policy and current décor arrangements are not fixed for every function. Confirm them when your date is reviewed. If a feature is not published here, that is deliberate: the team would rather give you an accurate answer than let a website claim decide your plan.',
      ],
      points: [
        { title: 'Parking and access', body: 'Ask how guest vehicles and baraat arrivals are coordinated on your date.' },
        { title: 'Timing windows', body: 'Confirm setup, function and wind-down timings before finalising invitations.' },
        { title: 'Catering policy', body: 'Clarify whether in-house catering, outside vendors or both are permitted.' },
      ],
    },
  ],
  related: [
    { label: 'Banquet spaces', href: '/banquet-spaces', note: 'See the hall and lawn options in context.' },
    { label: 'Contact & directions', href: '/contact', note: 'Reach the venue before scheduling a visit.' },
    { label: 'Photo gallery', href: '/gallery', note: 'Photographs of the hall, lawn and celebration setups.' },
  ],
};

CONTENT['/contact'] = {
  eyebrow: 'DIRECTIONS & ENQUIRIES',
  heading: 'Reaching Dev Palace at Rampur Tiraha, Khorabar',
  intro:
    'The venue is on the Khorabar side of Gorakhpur, near Sanskriti Public School & Engineering College. If you are travelling from elsewhere in the city, use the landmark rather than a street number — it is easier for guests and cab drivers to follow.',
  sections: [
    {
      heading: 'Navigating with a landmark',
      paragraphs: [
        'Search for Dev Palace, Rampur Tiraha, Khorabar, Gorakhpur in Google Maps, or use the directions link on this page. The Engineering College and school landmark keeps the final approach simple. For a baraat or a large group, share the same landmark with the driver in advance and confirm the entry point with the venue team.',
      ],
      points: [
        { title: 'Use the Google Maps link', body: 'It opens the venue search directly and is the most reliable route guide.' },
        { title: 'Share the landmark', body: 'Rampur Tiraha and Sanskriti Public School are easier than an unverified street address.' },
        { title: 'Call before visiting', body: 'A quick call helps the team keep time free for your walkthrough.' },
      ],
    },
    {
      heading: 'What to keep ready when you call',
      paragraphs: [
        'Have your preferred dates, the function type and an approximate guest range in front of you. If you are planning multiple functions, mention them together so availability can be checked in one conversation. Do not share payment details or sensitive documents through the website form.',
      ],
      points: [
        { title: 'Two or three dates', body: 'Gives the team flexibility to suggest the right space.' },
        { title: 'Function type', body: 'Wedding, reception, Haldi, Mehndi, Sangeet or birthday — each has a different flow.' },
        { title: 'Guest range', body: 'An approximate count is enough at the enquiry stage.' },
      ],
    },
  ],
  related: [
    { label: 'Send an enquiry', href: '/book-now', note: 'Share your dates and celebration details online.' },
    { label: 'About Dev Palace', href: '/about', note: 'The venue’s history and management approach.' },
    { label: 'Khorabar venue guide', href: '/banquet-hall-in-khorabar-gorakhpur', note: 'A local guide to the neighbourhood and venue access.' },
  ],
};

CONTENT['/book-now'] = {
  eyebrow: 'THE ENQUIRY PROCESS',
  heading: 'What happens after you send the Dev Palace enquiry form',
  intro:
    'The form starts a conversation; it does not block a date. Understanding that difference early makes the booking process less stressful, especially during wedding season when families are comparing several venues at once.',
  sections: [
    {
      heading: 'What the form does — and does not do',
      paragraphs: [
        'Your submission reaches the venue team with the details you provide. Someone reviews the preferred date and replies with availability or an alternative. No payment is taken online and no date is reserved by the form itself. If you need an immediate answer, calling the displayed enquiry number is the faster route.',
      ],
      points: [
        { title: 'Enquiry, not reservation', body: 'A submitted form is a request for the team to review your date.' },
        { title: 'Direct follow-up', body: 'Availability and arrangements are confirmed by the venue management.' },
        { title: 'No online payment', body: 'The website does not collect booking advances or card details.' },
      ],
    },
    {
      heading: 'A practical checklist for your message',
      paragraphs: [
        'Write the same details you would give on a phone call: preferred dates, function type, approximate guest count and whether you need the hall, the lawn or both. Mention any accessibility or elder-comfort needs. The clearer the message, the more useful the first reply will be.',
      ],
      points: [
        { title: 'Be specific about dates', body: 'Include a primary date and a backup if you have one.' },
        { title: 'Describe the function', body: 'A seated wedding dinner and a daytime Haldi need different planning.' },
        { title: 'Ask open questions', body: 'Parking, timing, catering and décor policy are fair questions at this stage.' },
      ],
    },
  ],
  related: [
    { label: 'Contact & directions', href: '/contact', note: 'Call directly or find the venue on the map.' },
    { label: 'Banquet spaces', href: '/banquet-spaces', note: 'Decide which format you want to tour.' },
    { label: 'Haldi ceremony planning', href: '/haldi-ceremony-in-gorakhpur', note: 'A closer look at daytime function requirements.' },
  ],
};

CONTENT['/blog'] = {
  eyebrow: 'THE DEV PALACE JOURNAL',
  heading: 'Practical venue guidance, written for Gorakhpur families',
  intro:
    'The journal covers the questions that come up repeatedly during venue visits: how to prepare for a walkthrough, when an indoor hall makes more sense than a lawn, and what to confirm before a date is finalised.',
  sections: [
    {
      heading: 'What these guides are for',
      paragraphs: [
        'These articles are not a substitute for a site visit. They are a way to arrive prepared, with the right questions and a clearer sense of how your function will use the space. Each guide is written around real planning decisions rather than generic wedding advice.',
      ],
      points: [
        { title: 'Walkthrough preparation', body: 'What to bring, what to ask and how to compare venues fairly.' },
        { title: 'Space decisions', body: 'Indoor comfort versus open-air atmosphere, explained without sales language.' },
        { title: 'Local context', body: 'Guidance shaped around Khorabar and Gorakhpur celebrations.' },
      ],
    },
    {
      heading: 'How to use a guide before enquiring',
      paragraphs: [
        'Read the article that matches your function, note the questions that apply to your family, and carry them into the enquiry. If a detail in an article is not confirmed for your date, ask the venue team rather than treating it as a promise. That habit prevents most booking misunderstandings.',
      ],
      points: [
        { title: 'Match the guide to the ritual', body: 'A Haldi morning and a Sangeet evening have different requirements.' },
        { title: 'Note your questions', body: 'A short list keeps the walkthrough focused.' },
        { title: 'Verify before committing', body: 'Confirm date-specific details directly with management.' },
      ],
    },
  ],
  related: [
    { label: 'Walkthrough checklist', href: '/blog/how-to-plan-your-banquet-venue-enquiry-in-gorakhpur', note: 'Prepare for your first venue visit.' },
    { label: 'AC hall vs open-air lawn', href: '/blog/choosing-between-ac-hall-and-open-air-lawn', note: 'Compare the two celebration formats.' },
    { label: 'Browse banquet spaces', href: '/banquet-spaces', note: 'Apply the guidance to the actual venue.' },
  ],
};

CONTENT['/wedding-venue-in-gorakhpur'] = {
  eyebrow: 'WEDDING & MARRIAGE PLANNING',
  heading: 'A marriage hall in Khorabar for the ceremony and the evening after',
  intro:
    'A wedding day is really several events sharing one date: the arrival, the ceremony, the photographs and the meal. Dev Palace plans around that sequence rather than treating the venue as a single backdrop.',
  sections: [
    {
      heading: 'The ceremony needs a different setup from the reception',
      paragraphs: [
        'Pheras and family rituals work best in a space where elders can sit close and the mandap has breathing room. The reception later in the day needs dining movement, a stage or focal point, and enough controlled space for guests to circulate. The indoor hall and the lawn can be used together or separately depending on the date.',
      ],
      points: [
        { title: 'Elder seating', body: 'Plan where grandparents and close family will sit during the ceremony, close to the mandap.' },
        { title: 'Baraat arrival', body: 'Confirm the entry point and parking coordination with management before the date.' },
        { title: 'Dining flow', body: 'Decide whether the meal is seated, buffet-style or spread across the evening.' },
      ],
    },
    {
      heading: 'Questions worth asking on your walkthrough',
      paragraphs: [
        'Ask how the space is handed over between the ceremony and the reception, what time the venue opens for setup, and how sound or music is managed in the evening. These practical answers shape the schedule more than a décor theme ever will.',
      ],
      points: [
        { title: 'Setup window', body: 'Confirm when decorators and vendors can begin work.' },
        { title: 'Sound and timing', body: 'Clarify evening music limits and wind-down timings.' },
        { title: 'Catering arrangements', body: 'Discuss menus, service style and vendor policy directly with the team.' },
      ],
    },
  ],
  related: [
    { label: 'Haldi ceremony venue', href: '/haldi-ceremony-in-gorakhpur', note: 'Plan the daytime ritual earlier in the week.' },
    { label: 'Mehndi ceremony venue', href: '/mehndi-ceremony-in-gorakhpur', note: 'Courtyard seating and henna artist logistics.' },
    { label: 'Sangeet night venue', href: '/sangeet-night-in-gorakhpur', note: 'Stage, sound and dinner planning.' },
    { label: 'Send an enquiry', href: '/book-now', note: 'Check availability for your wedding dates.' },
  ],
};

CONTENT['/haldi-ceremony-in-gorakhpur'] = {
  eyebrow: 'HALDI & DAYTIME RITUALS',
  heading: 'Why a Haldi ceremony needs its own venue plan',
  intro:
    'Haldi is informal, photographed closely and often scheduled in daylight. That combination puts a premium on natural light, easy movement and a comfortable place for elders who may not stay for the entire function.',
  sections: [
    {
      heading: 'Light, movement and a weather backup',
      paragraphs: [
        'A morning or afternoon Haldi works beautifully on the open-air lawn when the weather is stable. The indoor hall gives you a climate-controlled fallback if the forecast changes or the summer heat is too strong. Decide which format you prefer, then confirm how a last-minute shift would be handled.',
      ],
      points: [
        { title: 'Daylight photography', body: 'Natural light on the lawn suits candid Haldi photographs and video.' },
        { title: 'Elder comfort', body: 'Keep seating shaded and close to the activity, with the hall available if needed.' },
        { title: 'Weather conversation', body: 'Ask the venue team how an outdoor plan is adjusted if conditions change.' },
      ],
    },
    {
      heading: 'Keeping the ritual simple',
      paragraphs: [
        'Haldi functions tend to have shorter guest visits and more coming-and-going than an evening reception. That makes entry flow, parking coordination and a clear meal window more important than a large stage. A compact, well-organised setup usually serves the family better than an overbuilt one.',
      ],
      points: [
        { title: 'Guest arrival', body: 'Plan a single clear entry so guests do not wander through the venue.' },
        { title: 'Meal timing', body: 'A defined lunch window keeps the function moving without rushing the rituals.' },
        { title: 'Photography spots', body: 'Identify two or three spots for family photos before the event begins.' },
      ],
    },
  ],
  related: [
    { label: 'Mehndi ceremony venue', href: '/mehndi-ceremony-in-gorakhpur', note: 'The next daytime function in the sequence.' },
    { label: 'Wedding venue planning', href: '/wedding-venue-in-gorakhpur', note: 'How the main ceremony and reception fit together.' },
    { label: 'Photo gallery', href: '/gallery', note: 'Photographs of the lawn, hall and celebration setups.' },
  ],
};

CONTENT['/mehndi-ceremony-in-gorakhpur'] = {
  eyebrow: 'MEHNDI & COURTYARD GATHERINGS',
  heading: 'Mehndi planning around artists, seating and conversation',
  intro:
    'A Mehndi function is less about a stage and more about clusters: henna artists at work, relatives gathered around them, food within reach and enough shade for a long afternoon.',
  sections: [
    {
      heading: 'Seating that lets the function breathe',
      paragraphs: [
        'Plan the courtyard or hall layout around the henna artists first. Guests need to sit near the artists without blocking movement, and older relatives need comfortable chairs rather than low seating. If the function runs into the evening, confirm the lighting plan before decorators finalise their layout.',
      ],
      points: [
        { title: 'Artist corners', body: 'Give each henna artist a defined spot with room for waiting guests.' },
        { title: 'Shade and comfort', body: 'For a lawn function, keep seating shaded and water accessible.' },
        { title: 'Indoor backup', body: 'The air-conditioned hall is the fallback if heat or rain disrupts an outdoor plan.' },
      ],
    },
    {
      heading: 'Food, music and the pace of the afternoon',
      paragraphs: [
        'Mehndi often runs longer than families expect. A relaxed lunch window and background music suit the mood better than a tightly staged programme. Confirm how long the space is available and whether the setup can stay in place if the function overruns.',
      ],
      points: [
        { title: 'Flexible meal window', body: 'Chaat, lunch or continuous snacks — agree the format in advance.' },
        { title: 'Low-volume music', body: 'Conversation-friendly sound rather than a full performance setup.' },
        { title: 'Time buffer', body: 'Leave room for henna to finish and guests to leave gradually.' },
      ],
    },
  ],
  related: [
    { label: 'Haldi ceremony planning', href: '/haldi-ceremony-in-gorakhpur', note: 'The daytime ritual that often comes first.' },
    { label: 'Sangeet night venue', href: '/sangeet-night-in-gorakhpur', note: 'The evening function that follows.' },
    { label: 'Banquet spaces', href: '/banquet-spaces', note: 'Choose the courtyard or hall format.' },
  ],
};

CONTENT['/sangeet-night-in-gorakhpur'] = {
  eyebrow: 'SANGEET & MUSICAL EVENINGS',
  heading: 'Sangeet night planning: sound, stage and a dinner that keeps pace',
  intro:
    'Sangeet is the one function where the programme, the sound and the meal all compete for the same hours. A realistic run-through of the evening matters more than an elaborate stage.',
  sections: [
    {
      heading: 'Build the programme around the room',
      paragraphs: [
        'Family performances need a clear focal point and enough floor space for dancers without crowding the dining area. The indoor hall gives you controlled acoustics and lighting; the lawn suits a more open, informal evening. Confirm where the sound system will sit and how late amplified music can run.',
      ],
      points: [
        { title: 'Performance order', body: 'Keep the family acts short and sequence them before the meal service begins.' },
        { title: 'Sound placement', body: 'Check speaker positions so the dining end can still hold a conversation.' },
        { title: 'Stage footprint', body: 'Leave a safe distance between the performance area and guest seating.' },
      ],
    },
    {
      heading: 'Dinner without a bottleneck',
      paragraphs: [
        'A Sangeet crowd moves between the programme and the food. Confirm whether dinner is served in one window or split into phases, and how guests will queue or be served. The venue team can advise on a layout that keeps traffic away from the performance area.',
      ],
      points: [
        { title: 'Service style', body: 'Buffet, seated service or live counters each need a different floor plan.' },
        { title: 'Guest circulation', body: 'Keep the route to food separate from the performance zone.' },
        { title: 'Late-evening comfort', body: 'Check ventilation, lighting and transport coordination for a late finish.' },
      ],
    },
  ],
  related: [
    { label: 'Mehndi ceremony venue', href: '/mehndi-ceremony-in-gorakhpur', note: 'The afternoon function before Sangeet.' },
    { label: 'Wedding venue planning', href: '/wedding-venue-in-gorakhpur', note: 'The ceremony and reception that follow.' },
    { label: 'Send an enquiry', href: '/book-now', note: 'Check evening availability for your dates.' },
  ],
};

CONTENT['/birthday-party-venue-in-gorakhpur'] = {
  eyebrow: 'BIRTHDAYS & FAMILY MILESTONES',
  heading: 'A birthday venue that works for children and grandparents at once',
  intro:
    'Birthday guest lists usually span three generations. The space has to keep children safe and occupied while giving elders somewhere comfortable to sit and talk. That balance is easier to plan than it sounds.',
  sections: [
    {
      heading: 'Choose the format by age mix',
      paragraphs: [
        'A younger guest list benefits from the open-air lawn, where children can move without disturbing a formal dining room. A milestone birthday with a seated dinner and speeches works better in the air-conditioned hall. For a mixed group, the hall can host the meal while the lawn absorbs the pre-dinner energy.',
      ],
      points: [
        { title: 'Children’s area', body: 'Keep a visible, safe zone for games away from the main dining route.' },
        { title: 'Elder seating', body: 'Place chairs near the focal point but away from speaker volume.' },
        { title: 'Photo moment', body: 'Choose one clean backdrop for cake cutting and family photographs.' },
      ],
    },
    {
      heading: 'The small details that make the day run',
      paragraphs: [
        'Confirm the cake table, the power point for any music, and the timing for the meal. If children are attending, ask about access and exit routes. These practical points matter more than a theme, and they are best settled during a walkthrough.',
      ],
      points: [
        { title: 'Cake and gifts', body: 'Decide where the cake sits and who will manage gifts during the function.' },
        { title: 'Music level', body: 'Agree a volume that suits conversation as well as celebration.' },
        { title: 'Meal timing', body: 'A short, well-timed service keeps younger guests comfortable.' },
      ],
    },
  ],
  related: [
    { label: 'Banquet spaces', href: '/banquet-spaces', note: 'Compare the hall and lawn for a family party.' },
    { label: 'Facilities & access', href: '/facilities', note: 'What to verify for guests of different ages.' },
    { label: 'Send an enquiry', href: '/book-now', note: 'Share your date and approximate guest range.' },
  ],
};

CONTENT['/sagayi-engagement-venue-in-gorakhpur'] = {
  eyebrow: 'SAGAYI, ROKA & RING CEREMONIES',
  heading: 'A sagayi venue that keeps a short ceremony from feeling rushed',
  intro:
    'An engagement is the first function where both families are formally in one room. It lasts a fraction of a wedding, which is exactly why the seating, the stage position and the meal timing need deciding beforehand.',
  sections: [
    {
      heading: 'Plan the room around two families, not one stage',
      paragraphs: [
        'The ring exchange itself takes minutes. Most of the evening is greeting, introductions and photographs, so the layout has to keep the side aisles open. The air-conditioned hall gives the ceremony a calm centre for the rings and the blessings, while the lawn handles arrival photographs and the conversations that happen before everyone sits.',
        'Tell the venue team the approximate split between the two families. That single number decides whether the hall is arranged with a wide central aisle or with two seated blocks facing each other.',
      ],
      points: [
        { title: 'Stage sightlines', body: 'Elders should see the rings without standing or leaning into the aisle.' },
        { title: 'Two-family seating', body: 'Keep both sides visible so neither family is seated behind the stage.' },
        { title: 'Photograph corner', body: 'Choose one clean backdrop for the first family pictures of the day.' },
      ],
    },
    {
      heading: 'Keep the ceremony short and the meal on time',
      paragraphs: [
        'Because the function is short, a late buffet empties the room quickly. Decide whether the meal follows the rings or runs alongside them, and confirm the counter timing directly with management rather than assuming a standard slot.',
      ],
      points: [
        { title: 'Ring moment timing', body: 'Fix a time for the exchange so photographers and elders are ready together.' },
        { title: 'Meal sequencing', body: 'Agree whether lunch or dinner opens before or after the ceremony.' },
        { title: 'Roka on the same day', body: 'Ask about the changeover time if two functions share one date.' },
      ],
    },
  ],
  related: [
    { label: 'Wedding venue planning', href: '/wedding-venue-in-gorakhpur', note: 'The ceremony that follows the engagement.' },
    { label: 'Mehndi ceremony venue', href: '/mehndi-ceremony-in-gorakhpur', note: 'The afternoon function in the same wedding week.' },
    { label: 'Send an enquiry', href: '/book-now', note: 'Check sagayi dates and guest ranges.' },
  ],
};

CONTENT['/anniversary-party-venue-in-gorakhpur'] = {
  eyebrow: 'ANNIVERSARIES & FAMILY MILESTONES',
  heading: 'An anniversary venue built around the family photograph',
  intro:
    'Anniversary evenings are quieter than weddings, but the guest list is often wider: grandparents, grown children, cousins who have not met in years. The room has to let all of them sit, move and talk without a formal programme getting in the way.',
  sections: [
    {
      heading: 'Decide the shape of the evening first',
      paragraphs: [
        'A silver or golden anniversary usually includes a short speech segment, while a smaller anniversary is closer to a family dinner. In both cases the cake table becomes the centre of the room for a few minutes, so it needs space around it rather than a corner.',
        'The air-conditioned hall suits a seated dinner and speeches; the open lawn works for arrival, greeting and photographs, particularly when relatives arrive across a wide window of time.',
      ],
      points: [
        { title: 'Cake table position', body: 'Leave walking space on at least two sides so photographs do not stall.' },
        { title: 'Couple seating', body: 'Place it where relatives can reach them without crossing the buffet line.' },
        { title: 'One group photograph', body: 'Fix the moment in advance, usually straight after the cake.' },
      ],
    },
    {
      heading: 'Practical points worth settling early',
      paragraphs: [
        'Confirm the meal style, the timing of speeches and whether music will run through dinner. If older guests are travelling, share the arrival window so the team can explain parking and the shortest route into the hall.',
      ],
      points: [
        { title: 'Speech order', body: 'Keep the segment short and before dinner while everyone is seated.' },
        { title: 'Travel window', body: 'Tell the team when out-of-town relatives are expected to arrive.' },
        { title: 'Music level', body: 'Agree a volume that still allows conversation across the table.' },
      ],
    },
  ],
  related: [
    { label: 'Banquet spaces', href: '/banquet-spaces', note: 'Compare the indoor hall and the open lawn.' },
    { label: 'Party hall bookings', href: '/party-hall-in-gorakhpur', note: 'For smaller get-togethers and reunions.' },
    { label: 'Send an enquiry', href: '/book-now', note: 'Share the milestone, date and guest range.' },
  ],
};

CONTENT['/party-hall-in-gorakhpur'] = {
  eyebrow: 'PARTIES & GET-TOGETHERS',
  heading: 'A party hall for bookings that are not a wedding',
  intro:
    'Kitty parties, reunions, farewell dinners and family get-togethers have different requirements from a wedding: no long programme, no bridal stage, and a layout that lets people move between groups.',
  sections: [
    {
      heading: 'Set up for conversation, not ceremony',
      paragraphs: [
        'A wedding layout points every chair at one stage. A party works better with small clusters of seating, wide gaps between them and a clear route to the buffet. The air-conditioned hall handles an evening booking comfortably; the lawn suits a group that wants to move in and out during the evening.',
      ],
      points: [
        { title: 'Scattered seating', body: 'Smaller clusters keep groups talking instead of facing forward.' },
        { title: 'Buffet clearance', body: 'Keep the counter separated from the seating so queues do not cut through tables.' },
        { title: 'Sound level', body: 'Agree music volume that allows conversation across the room.' },
      ],
    },
    {
      heading: 'Confirm the format and timings directly',
      paragraphs: [
        'Group size, the day of the week and the time slot decide what the venue can offer. Dev Palace does not publish fixed party packages, so share the format and the expected number of guests and the team will confirm the hall or the lawn for your date.',
      ],
      points: [
        { title: 'Guest range', body: 'An approximate number is enough for the team to suggest a space.' },
        { title: 'Programme', body: 'Mention games, a short performance or a celebration segment in advance.' },
        { title: 'Meal style', body: 'Decide between a seated dinner and a casual buffet before the visit.' },
      ],
    },
  ],
  related: [
    { label: 'Birthday celebrations', href: '/birthday-party-venue-in-gorakhpur', note: 'For family birthdays with a wider age mix.' },
    { label: 'Anniversary parties', href: '/anniversary-party-venue-in-gorakhpur', note: 'For milestone evenings with speeches.' },
    { label: 'Send an enquiry', href: '/book-now', note: 'Share the format, date and guest count.' },
  ],
};

CONTENT['/catering'] = {
  eyebrow: 'CATERING ENQUIRIES',
  heading: 'Catering questions to raise before you compare banquet halls',
  intro:
    'Food is often the last item on a venue checklist, yet it shapes the guest experience more than any other arrangement. The right time to ask about catering policy is before you finalise a date.',
  sections: [
    {
      heading: 'Why catering details are discussed directly',
      paragraphs: [
        'Menus, service style and vendor arrangements depend on the function, the guest count and the date. Publishing a generic package would be misleading. Dev Palace keeps catering as an enquiry-led conversation so the answer matches your actual celebration rather than a website template.',
      ],
      points: [
        { title: 'Guest count', body: 'The meal plan changes with the number of guests and the service style.' },
        { title: 'Dietary needs', body: 'Raise preferences and restrictions early so the menu can be planned.' },
        { title: 'Vendor policy', body: 'Ask whether outside caterers are allowed and what coordination is required.' },
      ],
    },
    {
      heading: 'What to confirm in writing',
      paragraphs: [
        'Before confirming a date, ask for clarity on the meal window, service format, staffing and any venue-specific rules. If a detail is not published on this site, treat the conversation with management as the source of truth. That is the safest way to avoid surprises on the function day.',
      ],
      points: [
        { title: 'Service window', body: 'Agree when food is served relative to the rituals and performances.' },
        { title: 'Kitchen access', body: 'Confirm what the venue provides and what the caterer must bring.' },
        { title: 'Written confirmation', body: 'Keep the final arrangements in a single written summary.' },
      ],
    },
  ],
  related: [
    { label: 'Facilities', href: '/facilities', note: 'Venue arrangements to verify alongside catering.' },
    { label: 'Wedding venue planning', href: '/wedding-venue-in-gorakhpur', note: 'How the meal fits into the wedding day.' },
    { label: 'Contact the venue', href: '/contact', note: 'Raise specific catering questions directly.' },
  ],
};

function normalizePath(pathname: string): string {
  if (!pathname) return '/';
  const withoutQuery = pathname.split('?')[0].split('#')[0];
  if (withoutQuery.length > 1) return withoutQuery.replace(/\/+$/, '');
  return withoutQuery || '/';
}

export const DEEP_CONTENT_ROUTES = Object.keys(CONTENT);

export function resolveDeepContent(pathname: string): DeepContent | null {
  return CONTENT[normalizePath(pathname)] ?? null;
}
