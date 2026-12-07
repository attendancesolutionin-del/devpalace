import type { Language } from './language';
import type { CeremonyFlowStep, EventThemeKey } from './shared/schemas';

export interface EventStoryNote {
  title: string;
  body: string;
}

export interface EventStoryGalleryItem {
  mediaId: string;
  caption: string;
  note: string;
}

export interface EventStory {
  metaLabel: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  introHeading: string;
  introParagraphs: [string, string];
  pullQuote: string;
  pullQuoteNote: string;
  timeline: CeremonyFlowStep[];
  notes: EventStoryNote[];
  gallery: [EventStoryGalleryItem, EventStoryGalleryItem, EventStoryGalleryItem];
}

const en: Partial<Record<EventThemeKey, EventStory>> = {
  anniversary: {
    metaLabel: 'ANNIVERSARY PARTIES & MILESTONES',
    heroEyebrow: 'ANNIVERSARY VENUE IN KHORABAR, GORAKHPUR',
    heroTitle: 'An anniversary evening where the whole family sits at one table again.',
    heroDescription:
      'An air-conditioned hall for the cake, the garland and the speeches, an open lawn for photographs, and one address near Rampur Tiraha for everyone travelling in.',
    introHeading: 'An anniversary is usually the first time all three generations are in one room.',
    introParagraphs: [
      'The evening carries a different weight from a wedding: there is no long ritual programme, but there are grandparents who travelled, cousins who came after years, and a couple who would like to actually sit down at some point. Dev Palace keeps the format simple — a hall for the cake, the blessings and the meal, and the lawn for greeting, photographs and the small conversations that get missed during dinner.',
      'The team plans the layout for the milestone you are marking: a quiet family dinner, a silver or golden anniversary with speeches, or a larger gathering with a short programme. Cake, decoration, seating and menu style are confirmed directly for your date — the website does not sell a fixed package.',
    ],
    pullQuote: 'The anniversary photographs that matter are the ones with everyone actually in them.',
    pullQuoteNote: 'Plan the seating, not just the cake.',
    timeline: [
      {
        phase: '01 · Family Arrival',
        title: 'A welcome that gives everyone time',
        description:
          'Relatives arriving together are welcomed in the entry area before moving to the hall, so the greeting does not block the doorway or the photographs.',
        spaceFit: 'Main Arrival Area / Hall Foyer',
      },
      {
        phase: '02 · Cake, Garland & Speech',
        title: 'A simple centre for the milestone',
        description:
          'The couple’s seating and cake table are placed with a clean backdrop and enough room for children and grandchildren to step in for the group photograph.',
        spaceFit: 'Air-Conditioned Hall Stage',
      },
      {
        phase: '03 · Anniversary Dinner',
        title: 'A meal that keeps the family together',
        description:
          'Dining is arranged so buffet queues, elder seating and dessert service stay apart and guests can return to the same table after eating.',
        spaceFit: 'Dedicated Banquet Dining Layout',
      },
    ],
    notes: [
      {
        title: 'Seat the couple where they can be reached',
        body: 'Family members keep walking to the couple’s table through the evening. Place it where relatives can reach them without crossing the buffet or the speakers.',
      },
      {
        title: 'Keep the speeches short and early',
        body: 'Speeches land better before dinner, while everyone is still together. A short programme keeps the meal from turning into three parallel conversations.',
      },
      {
        title: 'Plan one group photograph',
        body: 'Decide the moment for the full-family photograph beforehand — usually straight after the cake — so nobody has to be gathered twice.',
      },
    ],
    gallery: [
      { mediaId: 'media-anniversary-cake', caption: 'Anniversary cake table with candles', note: 'Cake and milestone moment' },
      { mediaId: 'media-anniversary-entrance', caption: 'The entrance lit for the evening', note: 'Evening arrival setting' },
      { mediaId: 'media-hall-group-portrait', caption: 'Family and friends inside the hall', note: 'Indoor gathering space' },
    ],
  },
  engagement: {
    metaLabel: 'ENGAGEMENT & SAGAYI CEREMONIES',
    heroEyebrow: 'SAGAYI & RING CEREMONY VENUE IN KHORABAR, GORAKHPUR',
    heroTitle: 'A sagayi that feels like family meeting family, not a smaller wedding.',
    heroDescription:
      'A comfortable hall for the ring exchange and blessings, a lawn for the first photographs, and one address near Rampur Tiraha for both families.',
    introHeading: 'An engagement is a short function with a long list of people who want to be seen.',
    introParagraphs: [
      'The sagayi is usually the first formal meeting of both families, so the room matters more than the décor. Dev Palace gives the ring ceremony a calm centre — a stage with a clean backdrop, seating where elders can see the couple without standing, and space at the sides for relatives who want to greet and photograph without walking through the ceremony.',
      'Tell the team the format you have in mind: a ring exchange over lunch, an evening roka, or a sagayi followed by dinner. Seating, the stage position, the meal style and timings are confirmed for your date directly with management.',
    ],
    pullQuote: 'A ring ceremony works when the ring is the last thing anyone has to worry about.',
    pullQuoteNote: 'Short function, careful seating.',
    timeline: [
      {
        phase: '01 · Both Families Arrive',
        title: 'A welcome that does not rush anyone',
        description:
          'Entry and seating are arranged so both families can meet and settle before the ceremony starts, without crowding the stage.',
        spaceFit: 'Main Arrival Area / Hall',
      },
      {
        phase: '02 · Ring Exchange & Blessings',
        title: 'An intimate centre for the rings',
        description:
          'The stage is kept open and simple so the couple, the elders blessing them and the photographer all have room at the same moment.',
        spaceFit: 'Air-Conditioned Hall Stage',
      },
      {
        phase: '03 · Sagayi Lunch or Dinner',
        title: 'A meal where both families can sit',
        description:
          'Dining is planned so both sides can sit together, and the buffet line does not cut through the seating or the couple’s table.',
        spaceFit: 'Banquet Dining Area / Lawn Option',
      },
    ],
    notes: [
      {
        title: 'Decide who sits on the stage',
        body: 'An engagement stage usually holds the couple and a few elders. Agree the seating beforehand so the moment does not become a shuffling exercise.',
      },
      {
        title: 'Keep the ring moment close to the aisle',
        body: 'If most guests will want photographs right after the rings, keep the stage near the main route rather than at the far end of the hall.',
      },
      {
        title: 'Fix the meal timing early',
        body: 'A short function moves quickly. Confirm whether lunch is served after the rings or alongside them so neither the family nor the kitchen is waiting.',
      },
    ],
    gallery: [
      { mediaId: 'media-ring-box-marigolds', caption: 'Ring box surrounded by marigold flowers', note: 'Engagement detail' },
      { mediaId: 'media-mehndi-lounge', caption: 'Lounge seating for a family gathering', note: 'Guest seating' },
      { mediaId: 'media-floral-arch-aisle', caption: 'Floral arches over a mirrored aisle', note: 'Ceremony aisle styling' },
    ],
  },
  party: {
    metaLabel: 'PARTIES & GET-TOGETHERS',
    heroEyebrow: 'PARTY HALL IN KHORABAR, GORAKHPUR',
    heroTitle: 'A party hall for the bookings that are not a wedding.',
    heroDescription:
      'Kitty parties, reunions, farewells and family get-togethers in a hall that can be set up for conversation instead of a long programme.',
    introHeading: 'Most parties fail from a layout that was designed for a wedding.',
    introParagraphs: [
      'A get-together does not need a bridal stage or a fixed seating plan. What it needs is a room where people can move between groups, a clean route to the food, and enough light and sound to hear the person next to you. Dev Palace hosts these bookings in the air-conditioned hall, or on the lawn when the weather suits an evening outside.',
      'Share the format — kitty party, reunion, farewell, small family programme — and the approximate number of guests. The team will suggest whether the hall or the lawn fits better, and confirm timings, seating and menu style directly for your date.',
    ],
    pullQuote: 'A good party is mostly a good seating plan and a short queue at the buffet.',
    pullQuoteNote: 'Set up for conversation, not ceremony.',
    timeline: [
      {
        phase: '01 · Arrival & Mingling',
        title: 'Open space before anything starts',
        description:
          'Guests settle into a relaxed, lounge-style layout first, so the room does not feel like a formal function from the first minute.',
        spaceFit: 'Hall Foyer / Open-Air Lawn',
      },
      {
        phase: '02 · Programme or Games',
        title: 'A centre that can change with the plan',
        description:
          'Games, small performances or a short celebration get a flexible centre that can be arranged for your format rather than a fixed stage.',
        spaceFit: 'Air-Conditioned Banquet Hall',
      },
      {
        phase: '03 · Dinner & Farewell',
        title: 'A dining route that keeps conversations going',
        description:
          'Dinner is served with space between the buffet and seating so guests can refill and return to the same group.',
        spaceFit: 'Banquet Dining Area',
      },
    ],
    notes: [
      {
        title: 'Ask for scattered seating, not rows',
        body: 'Parties work better with small clusters of seating than with rows facing a stage. It changes how long guests actually stay.',
      },
      {
        title: 'Keep volume suited to conversation',
        body: 'Music that suits a wedding will stop a reunion from talking. Agree a comfortable level with the team before the evening.',
      },
      {
        title: 'Time the food to the programme',
        body: 'If the food arrives during games or speeches, both suffer. Decide when the buffet opens and keep the programme away from it.',
      },
    ],
    gallery: [
      { mediaId: 'media-night-pavilion', caption: 'Open pavilion lit for the evening', note: 'Evening get-together setting' },
      { mediaId: 'media-night-buffet-counter', caption: 'Buffet counter under an evening canopy', note: 'Evening dining setup' },
      { mediaId: 'media-hall-group-portrait', caption: 'Guests gathered inside the hall', note: 'Indoor gathering space' },
    ],
  },
  wedding: {
    metaLabel: 'WEDDINGS & MARRIAGE CEREMONIES',
    heroEyebrow: 'A WEDDING VENUE & MARRIAGE HALL IN KHORABAR, GORAKHPUR',
    heroTitle: 'A wedding venue in Gorakhpur where the day belongs to family, not the schedule.',
    heroDescription:
      'An air-conditioned hall for the stage and pheras, an open lawn for the baraat, and one address near Rampur Tiraha for everyone to find.',
    introHeading: 'Most wedding decisions are made by people who have attended dozens of them.',
    introParagraphs: [
      'Families planning a wedding in Gorakhpur often know which entrance gets crowded, when the baraat needs a pause, and why grandparents should not be seated behind a speaker. Dev Palace gives those decisions a clean setting: an indoor hall for the formal stage and late-night rituals, a lawn for the procession and photographs, and a dining route that keeps elders out of the crush.',
      'We are a banquet venue, not a wedding factory. The owner and team walk your family through the rooms, the entry, the mandap position, and the practical questions before a date is confirmed. Parking, timings, vendor movement, and menu style are discussed for your function — they are not sold as a fixed online package.',
    ],
    pullQuote: 'A wedding works when the family can stop directing traffic and start participating in it.',
    pullQuoteNote: 'The venue team’s view of a well-planned evening.',
    timeline: [
      {
        phase: '01 · Baraat Arrival & Welcome',
        title: 'A procession with a place to pause',
        description:
          'The entry near Rampur Tiraha gives the baraat room to arrive, greet, and settle before the family moves toward the stage or lawn.',
        spaceFit: 'Open-Air Celebration Lawn / Main Arrival Courtyard',
      },
      {
        phase: '02 · Jaimala & Stage Exchange',
        title: 'Clear sightlines for the first photographs',
        description:
          'The stage is arranged for varmala backdrops, family groups, and elder seating that does not depend on standing at the back.',
        spaceFit: 'Air-Conditioned Hall Stage or Open Lawn Stage',
      },
      {
        phase: '03 · Wedding Feast & Hospitality',
        title: 'Dinner that does not empty the room',
        description:
          'Dining is planned in distinct zones so buffet queues, elder seating, and dessert service do not collide during the evening.',
        spaceFit: 'Dedicated Banquet Dining Layout',
      },
      {
        phase: '04 · Sacred Mandap & Pheras',
        title: 'A quieter room for the night’s rituals',
        description:
          'Late-night pheras can continue in air-conditioned comfort after the dinner crowd moves away, with the mandap kept calm and uncluttered.',
        spaceFit: 'Air-Conditioned Hall (All-Season Late-Night Comfort)',
      },
    ],
    notes: [
      {
        title: 'Share a realistic baraat window',
        body: 'An early procession can sit in the sun; a late one compresses the jaimala. Keep a buffer before dinner rather than planning every minute back-to-back.',
      },
      {
        title: 'Place elder seating before décor',
        body: 'If grandparents cannot see the stage without standing, the layout still needs work. Mark their chairs before finalising the backdrop and flower frames.',
      },
      {
        title: 'Give the pheras their own quiet',
        body: 'Late-night rituals feel calmer after the dinner rush. Close the buffet before the mandap opens, and keep one clear route for the immediate family.',
      },
    ],
    gallery: [
      { mediaId: 'media-golden-floral-stage', caption: 'Golden floral stage under warm light', note: 'Wedding stage setting' },
      { mediaId: 'media-floral-arch-aisle', caption: 'Floral arches over a mirrored walkway', note: 'Ceremony aisle styling' },
      { mediaId: 'media-hall-aisle-opulent', caption: 'Sofa seating laid out on both sides of the hall', note: 'Indoor guest seating' },
    ],
  },
  haldi: {
    metaLabel: 'HALDI & SUNLIT MORNING RITUALS',
    heroEyebrow: 'A DAYLIGHT HALDI IN KHORABAR, GORAKHPUR',
    heroTitle: 'A Haldi ceremony in Gorakhpur, in the morning light.',
    heroDescription:
      'Marigold, brass, and a courtyard that lets the family gather without squeezing the ritual into a dark corner.',
    introHeading: 'The gentlest function of the wedding week is also the easiest one to overdecorate.',
    introParagraphs: [
      'A Haldi works best when the room does not compete with the ceremony. The open lawn gives you daylight for the turmeric, marigold and floral trays; the adjacent air-conditioned hall gives older guests somewhere cool to sit without leaving the function.',
      'We keep the setup practical: a clear central circle, shade where people will actually stand, and a short route to refreshments. Share your preferred start time and guest range with the team so the shade, seating and menu can be planned for that hour — not guessed from a photograph.',
    ],
    pullQuote: 'The best Haldi pictures are the ones where nobody is shielding their eyes from the sun.',
    pullQuoteNote: 'Plan for the hour you will actually be on the lawn.',
    timeline: [
      {
        phase: '01 · Morning Courtyard Setup',
        title: 'Marigold, brass, and a clear central circle',
        description:
          'The lawn is arranged around the ritual rather than a stage, so the family can sit close and the turmeric trays stay within reach.',
        spaceFit: 'Open-Air Celebration Lawn / Courtyard',
      },
      {
        phase: '02 · Circle Rituals & Blessings',
        title: 'An intimate ring for elders and cousins',
        description:
          'A smaller central seating ring keeps the blessings personal and gives the photographer clean sightlines across the family.',
        spaceFit: 'Open-Air Courtyard Pavilion',
      },
      {
        phase: '03 · Midday Cooling & Refreshments',
        title: 'A cool stop without leaving the venue',
        description:
          'After the rituals, elders and children can move into the hall for a break while snacks and lunch are readied nearby.',
        spaceFit: 'Adjacent Air-Conditioned Banquet Hall',
      },
    ],
    notes: [
      {
        title: 'Visit at the hour you will start',
        body: 'Morning shade moves. A walkthrough at the same time as your Haldi tells you more about comfort than an evening venue visit.',
      },
      {
        title: 'Keep a shaded retreat',
        body: 'Even a mild sun can tire grandparents. Confirm where they can sit indoors while still being part of the function.',
      },
      {
        title: 'Do not crowd the thali',
        body: 'A small ritual table photographs better and gives each relative room to apply haldi and bless the couple.',
      },
    ],
    gallery: [
      { mediaId: 'media-garland-welcome', caption: 'Marigold garlands at the entrance', note: 'Garland and floral styling' },
      { mediaId: 'media-ganesha-shrine', caption: 'A floral shrine for the morning ritual', note: 'Shrine and lamp setup' },
      { mediaId: 'media-hall-group-portrait', caption: 'Family gathered inside the hall', note: 'Indoor gathering space' },
    ],
  },
  mehndi: {
    metaLabel: 'MEHNDI & BOTANICAL COURTYARD GATHERINGS',
    heroEyebrow: 'A MEHNDI AFTERNOON IN KHORABAR, GORAKHPUR',
    heroTitle: 'A Mehndi ceremony in Gorakhpur, without the rush.',
    heroDescription:
      'A garden afternoon with room for artists, chai, cousins, and the older relatives who want to watch rather than queue.',
    introHeading: 'Mehndi needs more room than it looks.',
    introParagraphs: [
      'Artists need steady light and a table that does not move. Guests need somewhere to wait without standing over a henna cone. The lawn and adjacent hall let the function spread out: henna in the shade, refreshments nearby, and a quieter corner where grandparents can sit.',
      'We do not publish a fixed decor package for Mehndi. Tell us how many artists you expect and the team will suggest a seating plan that keeps the afternoon moving — including where the queue forms, where the photographs happen, and how the group moves indoors if the weather changes.',
    ],
    pullQuote: 'Henna cannot be rushed. The venue should not rush it either.',
    pullQuoteNote: 'A good Mehndi plan starts with the artists’ table.',
    timeline: [
      {
        phase: '01 · Botanical Arrival',
        title: 'Jasmine, greenery, and an easy welcome',
        description:
          'Guests arrive into a shaded garden setting where the henna artists and refreshment counters are visible without crossing the main function area.',
        spaceFit: 'Open-Air Lawn / Shaded Courtyard',
      },
      {
        phase: '02 · Henna Artistry Lounge',
        title: 'Daylight and a table that stays steady',
        description:
          'Artists are seated with natural light and enough clearance for guests to wait, talk, and take photographs without crowding their hands.',
        spaceFit: 'Shaded Lawn Pavilion or Indoor Hall',
      },
      {
        phase: '03 · Evening Tea & Folk Songs',
        title: 'A slower close to the afternoon',
        description:
          'Tea, snacks, and music can continue as the light softens, with indoor space available if the family wants a more contained evening.',
        spaceFit: 'Open-Air Grounds / Adjacent Hall',
      },
    ],
    notes: [
      {
        title: 'Count artists, not just guests',
        body: 'Two artists with a defined queue finish faster than four artists surrounded by a crowd. Agree on the order before the function begins.',
      },
      {
        title: 'Protect the work table',
        body: 'Natural light or a focused lamp matters more than a decorative backdrop. Keep bags and children’s chairs away from the artists’ elbows.',
      },
      {
        title: 'Keep chai within reach',
        body: 'A steady supply of tea, water and snacks makes the wait comfortable and keeps guests from drifting away from the courtyard.',
      },
    ],
    gallery: [
      { mediaId: 'media-pavilion-gathering', caption: 'Guests seated under the pavilion', note: 'Shaded pavilion seating' },
      { mediaId: 'media-pink-floral-stage', caption: 'Floral stage dressed in pink and white', note: 'Floral decor detail' },
      { mediaId: 'media-floral-aisle-2', caption: 'Aisle framed with floral pillars', note: 'Walkway styling' },
    ],
  },
  sangeet: {
    metaLabel: 'SANGEET NIGHT & MUSICAL CELEBRATIONS',
    heroEyebrow: 'A SANGEET EVENING IN KHORABAR, GORAKHPUR',
    heroTitle: 'A Sangeet night in Gorakhpur with one stage and every cousin in view.',
    heroDescription:
      'A room built for performances, family photographs, and dinner that begins after the last act — not halfway through it.',
    introHeading: 'A Sangeet is an acoustics and sightline problem disguised as a party.',
    introParagraphs: [
      'The indoor hall gives the stage a controlled room: sound stays inside, elders sit in front, and dinner can follow without moving the whole family to another address. The open lawn changes the mood, but outdoor sound and timings need more planning and are confirmed for your date.',
      'Share the performance order and the room you prefer. The team will explain how the stage, seating, dinner service and late-evening exit can flow together, so the evening feels like one function rather than three separate events.',
    ],
    pullQuote: 'If the back row cannot see the performance, it is a concert, not a family Sangeet.',
    pullQuoteNote: 'Sightlines matter as much as the set list.',
    timeline: [
      {
        phase: '01 · Twilight Lounge Arrival',
        title: 'A warm welcome before the lights go up',
        description:
          'Guests arrive into a candlelit foyer and move into the hall gradually, giving families time to greet each other before performances begin.',
        spaceFit: 'Air-Conditioned Banquet Hall Foyer',
      },
      {
        phase: '02 · Main Stage Performances',
        title: 'A stage the whole room can see',
        description:
          'Seating is arranged around clear stage views, with the dance floor kept separate from elder seating and the photographer’s route.',
        spaceFit: 'Air-Conditioned Banquet Hall Stage',
      },
      {
        phase: '03 · Celebratory Gala Supper',
        title: 'Dinner after the final performance',
        description:
          'The buffet opens as the programme winds down, so the audience stays for the last act and dinner becomes the natural second half of the evening.',
        spaceFit: 'Banquet Dining Wing / Open-Air Option',
      },
    ],
    notes: [
      {
        title: 'Get the stage height right',
        body: 'Performances look better and photograph better when the stage is visible beyond the first three rows. Ask about the stage layout during your visit.',
      },
      {
        title: 'Open dinner after the last act',
        body: 'A buffet opened mid-performance empties the audience. Plan the meal as a clear second half so every performer gets a full room.',
      },
      {
        title: 'Agree on sound limits',
        body: 'Indoor sound and neighbourhood timings are confirmed directly with the team. Keep your DJ briefed on the agreed window before the event.',
      },
    ],
    gallery: [
      { mediaId: 'media-dj-setup', caption: 'DJ and lighting setup on the stage', note: 'Evening stage setup' },
      { mediaId: 'media-wedding-entrance-night', caption: 'The entrance lit for the evening', note: 'Evening entrance lighting' },
      { mediaId: 'media-illuminated-buffet', caption: 'Buffet counter under warm lighting', note: 'Evening dining setup' },
    ],
  },
  birthday: {
    metaLabel: 'BIRTHDAY PARTIES & FAMILY MILESTONES',
    heroEyebrow: 'BIRTHDAY CELEBRATIONS IN KHORABAR, GORAKHPUR',
    heroTitle: 'A birthday party in Gorakhpur that works for every generation.',
    heroDescription:
      'Room for children to move, a clear cake corner, and a seat for grandparents who would rather watch the celebration than stand through it.',
    introHeading: 'Family birthdays are rarely just for the birthday person.',
    introParagraphs: [
      'There will be children who need floor space, parents who want to greet everyone, and grandparents who need a chair near the cake. The air-conditioned hall keeps the function contained; the lawn gives younger guests somewhere to burn energy. Either way, the venue stays one address for lunch, cake and photographs.',
      'Tell the team the age group and whether you are planning a daytime or evening celebration. Seating, the cake-table position and the menu are confirmed for your date, including a simple layout that keeps the cake away from the entry and the speakers away from elder seating.',
    ],
    pullQuote: 'The cake is on the table for ten minutes. The seating is what the rest of the evening remembers.',
    pullQuoteNote: 'A family birthday is mostly a seating plan.',
    timeline: [
      {
        phase: '01 · Guest Arrival',
        title: 'A welcome that does not block the door',
        description:
          'The entry and seating are arranged so arriving families can greet each other without crowding the cake table or the children’s area.',
        spaceFit: 'Air-Conditioned Banquet Hall',
      },
      {
        phase: '02 · Cake & Family Moments',
        title: 'A clear corner for the photographs',
        description:
          'The cake table gets a simple backdrop and enough space for the immediate family to gather, cut the cake and move away for the next group.',
        spaceFit: 'Indoor Banquet Hall',
      },
      {
        phase: '03 · Family Dinner',
        title: 'An unhurried meal for mixed ages',
        description:
          'Dinner is served with a short route for elders and enough room for children to move between courses without crossing the buffet line.',
        spaceFit: 'Indoor Hall / Lawn Option',
      },
    ],
    notes: [
      {
        title: 'Make a clear cake corner',
        body: 'Keep the cake away from the entry and give photographs a simple backdrop. A crowded cake table slows down the best part of the evening.',
      },
      {
        title: 'Plan for children’s energy',
        body: 'If the party includes young children, ask for a layout with open floor rather than tight rows of chairs.',
      },
      {
        title: 'Give elders a short route',
        body: 'Place grandparent seating near the cake table but away from speakers, with a clear path to dinner and the washrooms.',
      },
    ],
    gallery: [
      { mediaId: 'media-anniversary-cake', caption: 'Cake table set with candles and gold accents', note: 'Celebration cake table' },
      { mediaId: 'media-hall-group-portrait', caption: 'Family and friends inside the hall', note: 'Indoor gathering space' },
      { mediaId: 'media-pink-floral-stage', caption: 'Floral stage with soft lighting', note: 'Stage decor detail' },
    ],
  },
};

const hi: Partial<Record<EventThemeKey, EventStory>> = {
  anniversary: {
    metaLabel: 'वर्षगाँठ एवं पारिवारिक अवसर',
    heroEyebrow: 'खोराबर, गोरखपुर में वर्षगाँठ समारोह का वेन्यू',
    heroTitle: 'वर्षगाँठ की शाम, जब पूरा परिवार फिर एक मेज़ पर बैठता है।',
    heroDescription:
      'केक, वरमाला और भाषण के लिए एयर-कंडीशन्ड हॉल, तस्वीरों के लिए खुला लॉन, और रामपुर तिराहा के पास एक ही पता — ताकि दूर से आए रिश्तेदार आसानी से पहुँच सकें।',
    introHeading: 'वर्षगाँठ अक्सर वह पहली शाम होती है जब तीनों पीढ़ियाँ एक कमरे में होती हैं।',
    introParagraphs: [
      'शादी से अलग, इस शाम में लंबा कार्यक्रम नहीं होता — पर दादा-दादी आए होते हैं, बरसों बाद मिले कज़िन होते हैं, और एक जोड़ा जो कम से कम कुछ देर बैठना चाहता है। देव पैलेस प्रारूप सरल रखता है: केक, आशीर्वाद और भोजन के लिए हॉल, और स्वागत, तस्वीरों तथा उन छोटी बातचीतों के लिए लॉन जो डिनर के दौरान छूट जाती हैं।',
      'टीम आपके अवसर के हिसाब से लेआउट तय करती है — शांत पारिवारिक भोज, भाषण के साथ रजत या स्वर्ण वर्षगाँठ, या छोटे कार्यक्रम के साथ बड़ा समारोह। केक, सजावट, बैठक और मेनू की शैली आपकी तारीख के लिए सीधे तय होती है — वेबसाइट किसी तय पैकेज के रूप में नहीं बेचती।',
    ],
    pullQuote: 'असली वर्षगाँठ की तस्वीर वह है जिसमें पूरा परिवार सचमुच शामिल हो।',
    pullQuoteNote: 'बैठक की योजना बनाइए, सिर्फ़ केक की नहीं।',
    timeline: [
      {
        phase: '01 · परिवार का आगमन',
        title: 'ऐसा स्वागत जिसमें जल्दबाज़ी न हो',
        description:
          'साथ आए रिश्तेदारों का स्वागत प्रवेश क्षेत्र में होता है, फिर वे हॉल की ओर बढ़ते हैं — जिससे दरवाज़ा या फ़ोटो की जगह न रुके।',
        spaceFit: 'मुख्य आगमन क्षेत्र / हॉल फ़ोयर',
      },
      {
        phase: '02 · केक, वरमाला और भाषण',
        title: 'अवसर के लिए सादा केंद्र',
        description:
          'जोड़े की बैठक और केक टेबल साफ़ बैकड्रॉप के साथ रखी जाती है, जहाँ बच्चे और पोते-पोतियाँ समूह तस्वीर के लिए आसानी से आ सकें।',
        spaceFit: 'एयर-कंडीशन्ड हॉल स्टेज',
      },
      {
        phase: '03 · वर्षगाँठ का भोजन',
        title: 'ऐसा भोजन जो परिवार को साथ रखे',
        description:
          'भोजन इस तरह बिछाया जाता है कि बुफ़े की कतार, बड़ों की बैठक और मिठाई की सेवा अलग रहें और मेहमान खाने के बाद उसी मेज़ पर लौट सकें।',
        spaceFit: 'समर्पित बैंक्वेट डाइनिंग लेआउट',
      },
    ],
    notes: [
      {
        title: 'जोड़े को वहाँ बैठाइए जहाँ वे मिल सकें',
        body: 'पूरी शाम रिश्तेदार जोड़े की मेज़ तक आते रहते हैं। उसे वहाँ रखें जहाँ बुफ़े या स्पीकर से गुज़रे बिना लोग पहुँच सकें।',
      },
      {
        title: 'भाषण छोटे और पहले रखें',
        body: 'भाषण भोजन से पहले बेहतर लगते हैं, जब सब साथ हों। छोटा कार्यक्रम भोजन को तीन अलग बातचीतों में बँटने से बचाता है।',
      },
      {
        title: 'एक समूह तस्वीर पहले तय करें',
        body: 'पूरे परिवार की तस्वीर का समय पहले तय करें — आमतौर पर केक के तुरंत बाद — ताकि किसी को दोबारा इकट्ठा न होना पड़े।',
      },
    ],
    gallery: [
      { mediaId: 'media-anniversary-cake', caption: 'मोमबत्तियों के साथ वर्षगाँठ केक टेबल', note: 'केक और अवसर का क्षण' },
      { mediaId: 'media-anniversary-entrance', caption: 'शाम के लिए रोशनी से सजा प्रवेश', note: 'शाम के आगमन का माहौल' },
      { mediaId: 'media-hall-group-portrait', caption: 'हॉल में एकत्र परिवार और मेहमान', note: 'इनडोर मिलन स्थल' },
    ],
  },
  engagement: {
    metaLabel: 'सगाई एवं रिंग सेरेमनी',
    heroEyebrow: 'खोराबर, गोरखपुर में सगाई और रिंग सेरेमनी का वेन्यू',
    heroTitle: 'सगाई वह शाम हो जहाँ दो परिवार मिलते हैं, छोटी शादी नहीं लगती।',
    heroDescription:
      'रिंग एक्सचेंज और आशीर्वाद के लिए आरामदायक हॉल, पहली तस्वीरों के लिए लॉन, और रामपुर तिराहा के पास एक ही पता — जहाँ दोनों परिवार आसानी से पहुँचें।',
    introHeading: 'सगाई छोटी रस्म है, पर उसमें मिलने वालों की लंबी सूची होती है।',
    introParagraphs: [
      'सगाई अक्सर दोनों परिवारों की पहली औपचारिक भेंट होती है, इसलिए सजावट से ज़्यादा कमरा मायने रखता है। देव पैलेस रिंग सेरेमनी को शांत केंद्र देता है — साफ़ बैकड्रॉप वाला स्टेज, ऐसी बैठक जहाँ बड़ों को जोड़े को देखने के लिए खड़ा न होना पड़े, और किनारों पर जगह ताकि रिश्तेदार रस्म के बीच से गुज़रे बिना मिल सकें और तस्वीर ले सकें।',
      'टीम को अपना प्रारूप बताएँ: दोपहर के भोजन के साथ रिंग एक्सचेंज, शाम का रोका, या सगाई के बाद डिनर। बैठक, स्टेज की जगह, भोजन की शैली और समय आपकी तारीख के लिए सीधे प्रबंधन से तय होते हैं।',
    ],
    pullQuote: 'अच्छी रिंग सेरेमनी तब होती है जब अंगूठी के अलावा किसी और चीज़ की चिंता न रहे।',
    pullQuoteNote: 'छोटी रस्म, सोची-समझी बैठक।',
    timeline: [
      {
        phase: '01 · दोनों परिवारों का आगमन',
        title: 'ऐसा स्वागत जिसमें कोई जल्दी न हो',
        description:
          'प्रवेश और बैठक इस तरह रखी जाती है कि दोनों परिवार रस्म शुरू होने से पहले मिल और बैठ सकें, बिना स्टेज पर भीड़ बने।',
        spaceFit: 'मुख्य आगमन क्षेत्र / हॉल',
      },
      {
        phase: '02 · रिंग एक्सचेंज और आशीर्वाद',
        title: 'अंगूठियों के लिए नज़दीकी केंद्र',
        description:
          'स्टेज खुला और सादा रखा जाता है, ताकि जोड़ा, आशीर्वाद देते बड़े और फ़ोटोग्राफ़र — तीनों के पास एक ही समय में जगह रहे।',
        spaceFit: 'एयर-कंडीशन्ड हॉल स्टेज',
      },
      {
        phase: '03 · सगाई का भोजन',
        title: 'ऐसा भोजन जहाँ दोनों परिवार बैठ सकें',
        description:
          'भोजन इस तरह योजित होता है कि दोनों पक्ष साथ बैठें और बुफ़े की कतार बैठक या जोड़े की मेज़ के बीच से न गुज़रे।',
        spaceFit: 'बैंक्वेट डाइनिंग क्षेत्र / लॉन विकल्प',
      },
    ],
    notes: [
      {
        title: 'स्टेज पर कौन बैठेगा, यह तय करें',
        body: 'सगाई के स्टेज पर आमतौर पर जोड़ा और कुछ बड़े होते हैं। बैठक पहले तय करें, ताकि वह क्षण खिसकने की कवायद न बने।',
      },
      {
        title: 'रिंग का क्षण रास्ते के पास रखें',
        body: 'अगर ज़्यादातर मेहमान अंगूठी के तुरंत बाद तस्वीर चाहेंगे, तो स्टेज को मुख्य रास्ते के पास रखें, हॉल के सबसे दूर कोने में नहीं।',
      },
      {
        title: 'भोजन का समय पहले तय करें',
        body: 'छोटी रस्म जल्दी बीत जाती है। तय करें कि भोजन अंगूठी के बाद होगा या साथ में, ताकि परिवार या रसोई — कोई इंतज़ार में न रहे।',
      },
    ],
    gallery: [
      { mediaId: 'media-ring-box-marigolds', caption: 'गेंदे के फूलों से सजा रिंग बॉक्स', note: 'सगाई की बारीकी' },
      { mediaId: 'media-mehndi-lounge', caption: 'पारिवारिक मिलन के लिए लाउंज बैठक', note: 'मेहमानों की बैठक' },
      { mediaId: 'media-floral-arch-aisle', caption: 'दर्पण गलियारे पर फूलों के मेहराब', note: 'रस्म के गलियारे की सजावट' },
    ],
  },
  party: {
    metaLabel: 'पार्टी एवं पारिवारिक मिलन',
    heroEyebrow: 'खोराबर, गोरखपुर में पार्टी हॉल',
    heroTitle: 'उन पार्टियों के लिए हॉल, जो शादी नहीं हैं।',
    heroDescription:
      'किटी पार्टी, रियूनियन, विदाई और पारिवारिक मिलन — ऐसे हॉल में जिसे लंबे कार्यक्रम की जगह बातचीत के लिए सजाया जा सके।',
    introHeading: 'ज़्यादातर पार्टियाँ उस लेआउट से बिगड़ती हैं जो शादी के लिए बना हो।',
    introParagraphs: [
      'मिलन समारोह को दुल्हन का स्टेज या तय बैठक की ज़रूरत नहीं होती। ज़रूरत होती है ऐसे कमरे की जहाँ लोग समूहों के बीच आ-जा सकें, खाने तक साफ़ रास्ता हो, और इतनी रोशनी व आवाज़ हो कि बगल में बैठे व्यक्ति की बात सुनाई दे। देव पैलेस ऐसी बुकिंग एयर-कंडीशन्ड हॉल में या मौसम अनुकूल हो तो खुले लॉन में करता है।',
      'अपना प्रारूप बताएँ — किटी पार्टी, रियूनियन, विदाई, छोटा पारिवारिक कार्यक्रम — और मेहमानों की अनुमानित संख्या। टीम बताएगी कि हॉल या लॉन किसके लिए बेहतर है, और समय, बैठक व भोजन की शैली आपकी तारीख के लिए सीधे तय करेगी।',
    ],
    pullQuote: 'अच्छी पार्टी ज़्यादातर एक अच्छी बैठक और बुफ़े की छोटी कतार होती है।',
    pullQuoteNote: 'बातचीत के लिए सजाएँ, रस्म के लिए नहीं।',
    timeline: [
      {
        phase: '01 · आगमन और मिलना-जुलना',
        title: 'शुरुआत से पहले खुली जगह',
        description:
          'मेहमान पहले ढीली, लाउंज जैसी बैठक में बैठते हैं, ताकि कमरा पहले ही मिनट से औपचारिक समारोह जैसा न लगे।',
        spaceFit: 'हॉल फ़ोयर / खुला लॉन',
      },
      {
        phase: '02 · कार्यक्रम या खेल',
        title: 'ऐसा केंद्र जो योजना के साथ बदले',
        description:
          'खेल, छोटी प्रस्तुतियाँ या संक्षिप्त उत्सव एक लचीला केंद्र पाते हैं, जो तय स्टेज की जगह आपके प्रारूप के अनुसार सजाया जाता है।',
        spaceFit: 'एयर-कंडीशन्ड बैंक्वेट हॉल',
      },
      {
        phase: '03 · भोजन और विदाई',
        title: 'ऐसा भोजन मार्ग जहाँ बातचीत चलती रहे',
        description:
          'भोजन बुफ़े और बैठक के बीच जगह छोड़कर परोसा जाता है, ताकि मेहमान दोबारा ले सकें और उसी समूह में लौट सकें।',
        spaceFit: 'बैंक्वेट डाइनिंग क्षेत्र',
      },
    ],
    notes: [
      {
        title: 'कतार की जगह बिखरी बैठक माँगें',
        body: 'पार्टियाँ स्टेज की ओर देखती कतारों से बेहतर छोटे समूहों में चलती हैं। इससे बदलता है कि मेहमान कितनी देर रुकते हैं।',
      },
      {
        title: 'आवाज़ बातचीत के हिसाब से रखें',
        body: 'शादी वाला संगीत रियूनियन की बातचीत रोक देता है। शाम से पहले टीम के साथ आरामदायक स्तर तय करें।',
      },
      {
        title: 'भोजन का समय कार्यक्रम से जोड़ें',
        body: 'अगर खाना खेल या भाषण के दौरान आ जाए, तो दोनों बिगड़ते हैं। तय करें बुफ़े कब खुलेगा और कार्यक्रम उससे दूर रहे।',
      },
    ],
    gallery: [
      { mediaId: 'media-night-pavilion', caption: 'शाम के लिए रोशनी से सजा खुला पैवेलियन', note: 'शाम के मिलन का माहौल' },
      { mediaId: 'media-night-buffet-counter', caption: 'शाम की छतरी के नीचे बुफ़े काउंटर', note: 'शाम के भोजन की व्यवस्था' },
      { mediaId: 'media-hall-group-portrait', caption: 'हॉल में एकत्र मेहमान', note: 'इनडोर मिलन स्थल' },
    ],
  },
  wedding: {
    metaLabel: 'विवाह एवं शादी समारोह',
    heroEyebrow: 'खोराबर, गोरखपुर में वेडिंग वेन्यू और मैरिज हॉल',
    heroTitle: 'गोरखपुर में वेडिंग वेन्यू, जहाँ दिन परिवार का हो, समय-सारणी का नहीं।',
    heroDescription:
      'स्टेज और फेरों के लिए एयर-कंडीशन्ड हॉल, बारात के लिए खुला लॉन, और रामपुर तिराहा के पास एक ही पता — जहाँ पूरा परिवार आसानी से पहुँच सके।',
    introHeading: 'शादी के ज़्यादातर फ़ैसले वे लोग करते हैं, जो दर्जनों समारोहों में शामिल हो चुके हैं।',
    introParagraphs: [
      'गोरखपुर में शादी की योजना बनाने वाले परिवार अक्सर जानते हैं कि कौन-सा प्रवेश भीड़ में बदल जाता है, बारात को कब रुकना चाहिए, और दादा-दादी को स्पीकर के पीछे क्यों नहीं बैठाया जाना चाहिए। देव पैलेस उन फ़ैसलों को एक साफ़ माहौल देता है: औपचारिक स्टेज और देर रात की रस्मों के लिए इनडोर हॉल, बारात और तस्वीरों के लिए लॉन, और खाने का ऐसा रास्ता जो बड़ों को भीड़ से दूर रखे।',
      'हम एक बैंक्वेट वेन्यू हैं, शादी की फ़ैक्ट्री नहीं। तारीख तय होने से पहले मालिक और टीम आपके परिवार को हॉल, प्रवेश, मंडप की जगह और व्यावहारिक सवालों के साथ वेन्यू दिखाती है। पार्किंग, समय, वेंडर की आवाजाही और मेन्यू की शैली आपके समारोह के हिसाब से तय होती है — वेबसाइट पर किसी तय पैकेज के रूप में नहीं बेची जाती।',
    ],
    pullQuote: 'शादी तब सहज होती है जब परिवार भीड़ संभालना छोड़कर समारोह का हिस्सा बन सके।',
    pullQuoteNote: 'सही योजना वाली शाम पर वेन्यू टीम का नज़रिया।',
    timeline: [
      {
        phase: '01 · बारात का आगमन और स्वागत',
        title: 'जहाँ बारात रुककर साँस ले सके',
        description:
          'रामपुर तिराहा के पास प्रवेश क्षेत्र बारात को आने, अभिवादन करने और स्टेज या लॉन की ओर बढ़ने से पहले सहज होने की जगह देता है।',
        spaceFit: 'खुला उत्सव लॉन / मुख्य आगमन प्रांगण',
      },
      {
        phase: '02 · जयमाला और स्टेज',
        title: 'पहली तस्वीरों के लिए साफ़ नज़र',
        description:
          'स्टेज फूलों की वरमाला, पारिवारिक फ़ोटो और ऐसी बड़ों की बैठक के लिए तैयार होता है जिसके लिए पीछे खड़ा होना ज़रूरी न हो।',
        spaceFit: 'एयर-कंडीशन्ड हॉल स्टेज या खुला लॉन स्टेज',
      },
      {
        phase: '03 · भोज और आतिथ्य',
        title: 'ऐसा भोजन जो कमरा खाली न करे',
        description:
          'बुफ़े की कतार, बड़ों की बैठक और मिठाई की सेवा अलग-अलग ज़ोन में रहती हैं, जिससे शाम भीड़ में न बदले।',
        spaceFit: 'समर्पित बैंक्वेट डाइनिंग लेआउट',
      },
      {
        phase: '04 · पवित्र मंडप और फेरे',
        title: 'रात की रस्मों के लिए शांत कमरा',
        description:
          'रात का खाना खत्म होने के बाद फेरे एयर-कंडीशन्ड आराम में चल सकते हैं, जबकि मंडप शांत और साफ़ रहता है।',
        spaceFit: 'एयर-कंडीशन्ड हॉल (हर मौसम में रातभर आराम)',
      },
    ],
    notes: [
      {
        title: 'बारात का यथार्थपरक समय बताएँ',
        body: 'जल्दी आने वाली बारात धूप में बैठ सकती है; देर से आने वाली जयमाला का समय सिकोड़ देती है। हर मिनट भरने के बजाय रात के खाने से पहले थोड़ा बफ़र रखें।',
      },
      {
        title: 'सजावट से पहले बड़ों की बैठक',
        body: 'अगर दादा-दादी को खड़े हुए बिना स्टेज नहीं दिखता, तो लेआउट अभी अधूरा है। बैकड्रॉप और फूलों के फ़्रेम तय करने से पहले उनकी कुर्सियाँ तय करें।',
      },
      {
        title: 'फेरों के लिए अलग शांति',
        body: 'रात के खाने की भीड़ के बाद रस्में ज़्यादा शांत लगती हैं। मंडप खुलने से पहले बुफ़े बंद करें और नज़दीकी परिवार के लिए एक साफ़ रास्ता रखें।',
      },
    ],
    gallery: [
      { mediaId: 'media-golden-floral-stage', caption: 'गर्म रोशनी में सुनहरी फूलों वाला मंच', note: 'विवाह मंच की सजावट' },
      { mediaId: 'media-floral-arch-aisle', caption: 'दर्पण गलियारे पर फूलों के मेहराब', note: 'रस्म के गलियारे की सजावट' },
      { mediaId: 'media-hall-aisle-opulent', caption: 'हॉल के दोनों ओर सोफ़ों की बैठक', note: 'इनडोर मेहमान बैठक' },
    ],
  },
  haldi: {
    metaLabel: 'हल्दी एवं सुबह के मंगल अनुष्ठान',
    heroEyebrow: 'खोराबर, गोरखपुर में दिन की हल्दी',
    heroTitle: 'गोरखपुर में हल्दी की सुबह, सुबह की रोशनी में।',
    heroDescription:
      'गेंदा, पीतल और ऐसा आँगन जहाँ परिवार रस्म को किसी अंधेरे कोने में न समेटकर खुलकर मना सके।',
    introHeading: 'शादी के हफ़्ते की सबसे सहज रस्म को सजावट से ज़्यादा जगह चाहिए।',
    introParagraphs: [
      'हल्दी तब सबसे अच्छी लगती है जब माहौल रस्म से आगे न निकले। खुला लॉन हल्दी, गेंदा और फूलों की थालियों के लिए दिन की रोशनी देता है; साथ लगा एयर-कंडीशन्ड हॉल बड़े मेहमानों को समारोह छोड़े बिना ठंडी जगह देता है।',
      'सेटअप व्यावहारिक रहता है: बीच में साफ़ घेरा, वहाँ छाया जहाँ लोग वास्तव में खड़े होंगे, और खानपान तक छोटा रास्ता। अपना पसंदीदा शुरुआती समय और मेहमानों की संख्या टीम को बताएँ, ताकि उसी घंटे के हिसाब से छाया, बैठक और मेन्यू तय हो — किसी तस्वीर से अनुमान न लगाया जाए।',
    ],
    pullQuote: 'सबसे अच्छी हल्दी की तस्वीरें वे होती हैं जिनमें किसी को धूप से आँखें नहीं ढकनी पड़तीं।',
    pullQuoteNote: 'जिस घंटे लॉन पर होंगे, उसी के हिसाब से योजना बनाएँ।',
    timeline: [
      {
        phase: '01 · सुबह का आँगन',
        title: 'गेंदा, पीतल और साफ़ केंद्रीय घेरा',
        description:
          'लॉन स्टेज के बजाय रस्म के चारों ओर सजता है, जिससे परिवार पास बैठ सके और हल्दी की थालियाँ हाथ के पास रहें।',
        spaceFit: 'खुला उत्सव लॉन / आँगन',
      },
      {
        phase: '02 · घेरे में रस्म और आशीर्वाद',
        title: 'बड़ों और कज़िन्स के लिए नज़दीकी घेरा',
        description:
          'छोटा केंद्रीय घेरा आशीर्वाद को व्यक्तिगत रखता है और फ़ोटोग्राफ़र को परिवार पर साफ़ नज़र देता है।',
        spaceFit: 'खुला आँगन पवेलियन',
      },
      {
        phase: '03 · दोपहर की ठंडक और जलपान',
        title: 'वेन्यू छोड़े बिना ठंडी जगह',
        description:
          'रस्म के बाद बड़े और बच्चे हॉल में आराम कर सकते हैं, जबकि पास में स्नैक्स और दोपहर का खाना तैयार होता है।',
        spaceFit: 'साथ का एयर-कंडीशन्ड बैंक्वेट हॉल',
      },
    ],
    notes: [
      {
        title: 'उसी घंटे वेन्यू देखें जब शुरू करेंगे',
        body: 'सुबह की छाया बदलती है। हल्दी के समय पर वेन्यू विज़िट करने से आराम का अंदाज़ा शाम की विज़िट से बेहतर मिलता है।',
      },
      {
        title: 'छाया वाली जगह तय रखें',
        body: 'हल्की धूप भी बड़ों को थका सकती है। पहले से देख लें कि वे समारोह का हिस्सा रहते हुए कहाँ बैठ सकेंगे।',
      },
      {
        title: 'थाली के आसपास भीड़ न लगाएँ',
        body: 'छोटी रस्म की मेज़ तस्वीरों में बेहतर लगती है और हर रिश्तेदार को हल्दी लगाकर आशीर्वाद देने की जगह देती है।',
      },
    ],
    gallery: [
      { mediaId: 'media-garland-welcome', caption: 'प्रवेश पर गेंदे के फूलों की माला', note: 'माला और फूलों की सजावट' },
      { mediaId: 'media-ganesha-shrine', caption: 'सुबह की रस्म के लिए फूलों वाला मंदिर', note: 'मंदिर और दीयों की सजावट' },
      { mediaId: 'media-hall-group-portrait', caption: 'हॉल में इकट्ठा परिवार', note: 'इनडोर बैठक की जगह' },
    ],
  },
  mehndi: {
    metaLabel: 'मेहंदी एवं बगीचे की महफ़िल',
    heroEyebrow: 'खोराबर, गोरखपुर में मेहंदी की दोपहर',
    heroTitle: 'गोरखपुर में मेहंदी की दोपहर, बिना जल्दबाज़ी।',
    heroDescription:
      'बगीचे वाली दोपहर जहाँ कलाकारों, चाय, कज़िन्स और उन बड़ों के लिए जगह हो जो कतार में खड़े होने के बजाय देखना पसंद करें।',
    introHeading: 'मेहंदी को दिखने से ज़्यादा जगह चाहिए।',
    introParagraphs: [
      'कलाकारों को स्थिर रोशनी और ऐसी मेज़ चाहिए जो हिले नहीं। मेहमानों को ऐसी जगह चाहिए जहाँ वे किसी के हाथ पर झुके बिना इंतज़ार कर सकें। लॉन और साथ का हॉल समारोह को फैलाते हैं: छाया में मेहंदी, पास में जलपान, और बड़ों के लिए शांत कोना।',
      'मेहंदी के लिए हम कोई तय सजावट पैकेज नहीं दिखाते। आप कितने कलाकारों की सोच रहे हैं, यह बताएँ। टीम बैठक की ऐसी योजना सुझाएगी जिसमें कतार कहाँ बनेगी, तस्वीरें कहाँ होंगी, और मौसम बदलने पर समूह अंदर कैसे जाएगा — यह सब पहले से साफ़ रहे।',
    ],
    pullQuote: 'मेहंदी जल्दी नहीं लगती। वेन्यू को भी उसे जल्दी नहीं करनी चाहिए।',
    pullQuoteNote: 'अच्छी मेहंदी योजना कलाकार की मेज़ से शुरू होती है।',
    timeline: [
      {
        phase: '01 · बगीचे में आगमन',
        title: 'चमेली, हरियाली और सहज स्वागत',
        description:
          'मेहमान छायादार बगीचे में पहुँचते हैं, जहाँ मेहंदी कलाकार और जलपान काउंटर मुख्य समारोह क्षेत्र को पार किए बिना दिखते हैं।',
        spaceFit: 'खुला लॉन / छायादार आँगन',
      },
      {
        phase: '02 · मेहंदी लाउंज',
        title: 'दिन की रोशनी और स्थिर मेज़',
        description:
          'कलाकारों के लिए प्राकृतिक रोशनी और इतनी जगह रहती है कि मेहमान इंतज़ार करते हुए बात कर सकें और तस्वीरें ले सकें।',
        spaceFit: 'छायादार लॉन पवेलियन या इनडोर हॉल',
      },
      {
        phase: '03 · शाम की चाय और लोकगीत',
        title: 'दोपहर का धीमा समापन',
        description:
          'रोशनी ढलने के साथ चाय, स्नैक्स और संगीत चल सकते हैं; परिवार चाहे तो अधिक सीमित शाम के लिए इनडोर जगह उपलब्ध रहती है।',
        spaceFit: 'खुला प्रांगण / साथ का हॉल',
      },
    ],
    notes: [
      {
        title: 'सिर्फ़ मेहमान नहीं, कलाकार भी गिनें',
        body: 'तय कतार वाले दो कलाकार, भीड़ से घिरे चार कलाकारों से जल्दी काम पूरा करते हैं। शुरुआत से पहले क्रम तय करें।',
      },
      {
        title: 'काम की मेज़ बचाएँ',
        body: 'सजावटी बैकड्रॉप से ज़्यादा ज़रूरी प्राकृतिक रोशनी या एक अच्छा लैंप है। बैग और बच्चों की कुर्सियाँ कलाकारों की कोहनी से दूर रखें।',
      },
      {
        title: 'चाय पास रखें',
        body: 'लगातार चाय, पानी और स्नैक्स इंतज़ार को आरामदायक बनाते हैं और मेहमानों को आँगन से दूर नहीं जाने देते।',
      },
    ],
    gallery: [
      { mediaId: 'media-pavilion-gathering', caption: 'पवेलियन में बैठे मेहमान', note: 'छायादार पवेलियन बैठक' },
      { mediaId: 'media-pink-floral-stage', caption: 'गुलाबी और सफ़ेद फूलों वाला मंच', note: 'फूलों की सजावट' },
      { mediaId: 'media-floral-aisle-2', caption: 'फूलों के खंभों से सजा रास्ता', note: 'गलियारे की सजावट' },
    ],
  },
  sangeet: {
    metaLabel: 'संगीत संध्या एवं संगीतमय उत्सव',
    heroEyebrow: 'खोराबर, गोरखपुर में संगीत की शाम',
    heroTitle: 'गोरखपुर में संगीत की रात, एक मंच और सबकी नज़र में।',
    heroDescription:
      'प्रस्तुतियों, पारिवारिक तस्वीरों और आख़िरी प्रस्तुति के बाद शुरू होने वाले भोजन के लिए बना कमरा — बीच में नहीं।',
    introHeading: 'संगीत की शाम दिखने में पार्टी है, पर असल में आवाज़ और नज़र की योजना है।',
    introParagraphs: [
      'इनडोर हॉल स्टेज को एक नियंत्रित कमरा देता है: आवाज़ अंदर रहती है, बड़े सामने बैठते हैं, और पूरे परिवार को दूसरे पते पर जाने के बिना रात का खाना मिल जाता है। खुला लॉन माहौल बदल देता है, लेकिन बाहर की आवाज़ और समय की अधिक योजना चाहिए — यह आपकी तारीख के हिसाब से तय होता है।',
      'अपना प्रस्तुति क्रम और पसंदीदा कमरा बताएँ। टीम समझाएगी कि स्टेज, बैठक, भोजन और देर शाम की विदाई एक साथ कैसे चल सकते हैं, ताकि शाम तीन अलग कार्यक्रमों के बजाय एक समारोह लगे।',
    ],
    pullQuote: 'अगर आख़िरी पंक्ति को प्रस्तुति नहीं दिखती, तो वह पारिवारिक संगीत नहीं, कॉन्सर्ट है।',
    pullQuoteNote: 'सेट लिस्ट जितनी ज़रूरी नज़र की दूरी भी है।',
    timeline: [
      {
        phase: '01 · शाम के लाउंज में आगमन',
        title: 'रोशनी बढ़ने से पहले गर्म स्वागत',
        description:
          'मेहमान मोमबत्ती की रोशनी वाले फ़ोयर से धीरे-धीरे हॉल में आते हैं, जिससे प्रस्तुतियों से पहले परिवार एक-दूसरे से मिल सके।',
        spaceFit: 'एयर-कंडीशन्ड बैंक्वेट हॉल फ़ोयर',
      },
      {
        phase: '02 · मुख्य मंच प्रस्तुतियाँ',
        title: 'ऐसा मंच जो पूरे कमरे को दिखे',
        description:
          'बैठक ऐसी रहती है कि स्टेज हर पंक्ति से दिखे; डांस फ़्लोर बड़ों की बैठक और फ़ोटोग्राफ़र के रास्ते से अलग रहता है।',
        spaceFit: 'एयर-कंडीशन्ड बैंक्वेट हॉल स्टेज',
      },
      {
        phase: '03 · उत्सव का रात्रिभोज',
        title: 'आख़िरी प्रस्तुति के बाद भोजन',
        description:
          'कार्यक्रम धीमा होते ही बुफ़े खुलता है, जिससे दर्शक आख़िरी प्रस्तुति तक रुकते हैं और रात का खाना शाम का स्वाभाविक दूसरा हिस्सा बन जाता है।',
        spaceFit: 'बैंक्वेट डाइनिंग विंग / खुला विकल्प',
      },
    ],
    notes: [
      {
        title: 'स्टेज की ऊँचाई सही रखें',
        body: 'प्रस्तुतियाँ तभी अच्छी दिखती और तस्वीरों में आती हैं जब स्टेज पहली तीन पंक्तियों से आगे भी दिखे। विज़िट के समय स्टेज का लेआउट ज़रूर देखें।',
      },
      {
        title: 'आख़िरी प्रस्तुति के बाद बुफ़े खोलें',
        body: 'प्रस्तुति के बीच खुलने वाला बुफ़े दर्शकों को खाली कर देता है। भोजन को साफ़ दूसरे हिस्से की तरह रखें, ताकि हर कलाकार को पूरा कमरा मिले।',
      },
      {
        title: 'आवाज़ की सीमा तय करें',
        body: 'इनडोर आवाज़ और इलाके के समय की पुष्टि सीधे टीम से करें। कार्यक्रम से पहले अपने DJ को तय समय-सीमा बता दें।',
      },
    ],
    gallery: [
      { mediaId: 'media-dj-setup', caption: 'मंच पर डीजे और लाइटिंग', note: 'शाम के मंच की तैयारी' },
      { mediaId: 'media-wedding-entrance-night', caption: 'शाम के लिए रोशन प्रवेश', note: 'शाम की रोशनी' },
      { mediaId: 'media-illuminated-buffet', caption: 'गर्म रोशनी में बुफ़े', note: 'शाम के भोजन की व्यवस्था' },
    ],
  },
  birthday: {
    metaLabel: 'जन्मदिन एवं पारिवारिक मिलन',
    heroEyebrow: 'खोराबर, गोरखपुर में जन्मदिन समारोह',
    heroTitle: 'गोरखपुर में जन्मदिन, जो हर पीढ़ी के लिए काम करे।',
    heroDescription:
      'बच्चों के खेलने की जगह, केक के लिए साफ़ कोना, और दादा-दादी के लिए वह कुर्सी जहाँ से वे समारोह देख सकें।',
    introHeading: 'पारिवारिक जन्मदिन सिर्फ़ जन्मदिन वाले का नहीं होता।',
    introParagraphs: [
      'बच्चों को खुली जगह चाहिए, माता-पिता को सबसे मिलने का समय, और दादा-दादी को केक के पास कुर्सी। एयर-कंडीशन्ड हॉल समारोह को एक जगह रखता है; खुला लॉन बच्चों को ऊर्जा खर्च करने की जगह देता है। दोनों तरह, दोपहर का खाना, केक और तस्वीरें एक ही पते पर होती हैं।',
      'टीम को बच्चों की उम्र और दिन या शाम का समय बताएँ। बैठक, केक की मेज़ की जगह और मेन्यू आपकी तारीख के लिए तय होते हैं, जिसमें केक को प्रवेश से दूर और स्पीकर को बड़ों की बैठक से दूर रखने वाला सरल लेआउट भी शामिल है।',
    ],
    pullQuote: 'केक मेज़ पर दस मिनट रहता है। बाकी शाम बैठक की व्यवस्था याद रहती है।',
    pullQuoteNote: 'पारिवारिक जन्मदिन ज़्यादातर बैठक की योजना होता है।',
    timeline: [
      {
        phase: '01 · मेहमानों का आगमन',
        title: 'ऐसा स्वागत जो दरवाज़ा न रोके',
        description:
          'प्रवेश और बैठक ऐसे रहते हैं कि आते परिवार एक-दूसरे से मिल सकें और केक की मेज़ या बच्चों की जगह पर भीड़ न लगे।',
        spaceFit: 'एयर-कंडीशन्ड बैंक्वेट हॉल',
      },
      {
        phase: '02 · केक और पारिवारिक पल',
        title: 'तस्वीरों के लिए साफ़ कोना',
        description:
          'केक की मेज़ को सरल बैकड्रॉप और इतनी जगह मिलती है कि नज़दीकी परिवार केक काटकर अगले समूह के लिए हट सके।',
        spaceFit: 'इनडोर बैंक्वेट हॉल',
      },
      {
        phase: '03 · पारिवारिक भोजन',
        title: 'मिली-जुली उम्र के लिए बिना जल्दबाज़ी',
        description:
          'भोजन बड़ों के लिए छोटे रास्ते और बच्चों के लिए इतनी जगह के साथ परोसा जाता है कि वे बुफ़े से टकराएँ बिना आ-जा सकें।',
        spaceFit: 'इनडोर हॉल / लॉन विकल्प',
      },
    ],
    notes: [
      {
        title: 'केक का कोना साफ़ रखें',
        body: 'केक को प्रवेश से दूर रखें और तस्वीरों के लिए सरल बैकड्रॉप दें। भीड़ वाली केक मेज़ शाम का सबसे अच्छा हिस्सा धीमा कर देती है।',
      },
      {
        title: 'बच्चों की ऊर्जा के लिए जगह',
        body: 'अगर छोटे बच्चे शामिल हैं, तो कसी हुई कुर्सियों की पंक्तियों के बजाय खुली जगह वाला लेआउट माँगें।',
      },
      {
        title: 'बड़ों के लिए छोटा रास्ता',
        body: 'दादा-दादी की बैठक केक मेज़ के पास लेकिन स्पीकर से दूर रखें, और भोजन तथा वॉशरूम तक साफ़ रास्ता रखें।',
      },
    ],
    gallery: [
      { mediaId: 'media-anniversary-cake', caption: 'मोमबत्तियों और सुनहरे रंग में केक टेबल', note: 'केक टेबल की सजावट' },
      { mediaId: 'media-hall-group-portrait', caption: 'हॉल में परिवार और मेहमान', note: 'इनडोर बैठक' },
      { mediaId: 'media-pink-floral-stage', caption: 'नरम रोशनी में फूलों वाला मंच', note: 'मंच की सजावट' },
    ],
  },
};

export const EVENT_STORIES: Record<Language, Partial<Record<EventThemeKey, EventStory>>> = {
  en,
  hi,
};

export function resolveEventStory(themeKey: EventThemeKey, language: Language): EventStory | null {
  return EVENT_STORIES[language][themeKey] ?? EVENT_STORIES.en[themeKey] ?? null;
}
