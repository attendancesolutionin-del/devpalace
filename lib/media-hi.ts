import type { Language } from './language';
import type { MediaItem } from './shared/schemas';

export const MEDIA_CAPTIONS_HI: Record<string, { caption: string; category: string }> = {
  'media-hero-hall': { caption: 'इनडोर बैंक्वेट हॉल — भोजन और बैठक की व्यवस्था', category: 'इनडोर हॉल' },
  'media-open-lawn': { caption: 'शाम के समारोह के लिए खुला लॉन', category: 'खुला लॉन' },
  'media-wedding-mandap': { caption: 'फूलों और पीतल के खंभों वाला विवाह मंडप', category: 'विवाह' },
  'media-haldi-courtyard': { caption: 'गेंदा और पीतल के बर्तनों वाली हल्दी की सुबह', category: 'हल्दी' },
  'media-mehndi-lounge': { caption: 'हरियाली के बीच मेहंदी की बैठक', category: 'मेहंदी' },
  'media-sangeet-twilight': { caption: 'झूमर और मोमबत्तियों की रोशनी में संगीत की शाम', category: 'संगीत' },
  'media-hall-celebration': { caption: 'विवाह के लिए सजा बैंक्वेट हॉल', category: 'विवाह' },
  'media-golden-floral-stage': { caption: 'सुनहरे फूलों वाला विवाह मंच', category: 'विवाह' },
  'media-floral-aisle': { caption: 'फूलों से सजा गलियारा', category: 'विवाह' },
  'media-celebration-canopy': { caption: 'फूलों और लालटेन वाला कैनोपी', category: 'विवाह' },
  'media-pink-floral-stage': { caption: 'गुलाबी फूलों वाला मंच', category: 'विवाह' },
  'media-wedding-entrance-night': { caption: 'रात में रोशन प्रवेश', category: 'विवाह' },
  'media-illuminated-buffet': { caption: 'रोशनी में बुफ़े की व्यवस्था', category: 'विवाह' },
  'media-garland-welcome': { caption: 'माला से सजा प्रवेश', category: 'हल्दी' },
  'media-hall-group-portrait': { caption: 'हॉल में पारिवारिक तस्वीर', category: 'विवाह' },
  'media-wedding-buffet': { caption: 'फूलों से सजा बुफ़े काउंटर', category: 'विवाह' },
  'media-anniversary-cake': { caption: 'सालगिरह का केक टेबल', category: 'रिसेप्शन' },
  'media-anniversary-entrance': { caption: 'रोशन समारोह प्रवेश', category: 'रिसेप्शन' },
  'media-gold-white-display': { caption: 'सुनहरी-सफ़ेद सजावट', category: 'विवाह' },
  'media-radha-krishna-stage': { caption: 'राधा-कृष्ण मंच', category: 'विवाह' },
  'media-ganesha-shrine': { caption: 'फूलों वाला गणेश मंदिर', category: 'हल्दी' },
  'media-ring-box-marigolds': { caption: 'गेंदे के फूलों में रिंग बॉक्स', category: 'विवाह' },
  'media-pavilion-gathering': { caption: 'पवेलियन में मेहमान', category: 'मेहंदी' },
  'media-dj-setup': { caption: 'डीजे और लाइटिंग सेटअप', category: 'संगीत' },
  'media-floral-aisle-2': { caption: 'फूलों के खंभों वाला गलियारा', category: 'विवाह' },
  'media-hall-aisle-opulent': { caption: 'दोनों ओर सोफ़ा बैठक वाला हॉल', category: 'विवाह' },
  'media-floral-arch-aisle': { caption: 'फूलों के मेहराबों वाला दर्पण गलियारा', category: 'विवाह' },
  'media-night-pavilion': { caption: 'रात में रोशन खुला पवेलियन', category: 'खुला लॉन' },
  'media-night-buffet-counter': { caption: 'शाम की छतरी के नीचे बुफ़े काउंटर', category: 'खानपान' },
};

const MEDIA_ALT_HI: Record<string, string> = {
  'media-hero-hall':
    'वातानुकूलित बैंक्वेट हॉल में गोल मेज़ों की बैठक और क्रिस्टल झूमरों की रोशनी',
  'media-open-lawn':
    'शाम के समारोह के लिए दीयों और लालटेन से सजा खुला लॉन',
  'media-wedding-mandap':
    'सफ़ेद फूलों, पीतल के खंभों और रेशमी परदों वाला विवाह मंडप',
  'media-haldi-courtyard':
    'गेंदे के फूल, पीतल के बर्तन और धूप से सजी हल्दी की सुबह',
  'media-mehndi-lounge':
    'हरियाली, क्रीम बैठक और पीतल की ट्रे के बीच मेहंदी की महफ़िल',
  'media-sangeet-twilight':
    'ट्वाइलाइट बैंगनी रोशनी, झूमर और मंच पर संगीत की शाम',
  'media-hall-celebration': 'गोल मेज़ों और परदों वाले मंच के साथ विवाह के लिए सजा बैंक्वेट हॉल',
  'media-golden-floral-stage': 'सुनहरे फूलों, परदों और गर्म रोशनी से सजा विवाह मंच',
  'media-floral-aisle': 'सफ़ेद और हल्के गुलाबी फूलों से सजा विवाह का गलियारा',
  'media-celebration-canopy': 'गर्म लालटेन की रोशनी और फूलों से सजा परदों वाला कैनोपी',
  'media-pink-floral-stage': 'गुलाबी और सफ़ेद फूलों तथा नरम रोशनी में सजा विवाह मंच',
  'media-wedding-entrance-night': 'शाम के समारोह के लिए रोशन किया गया विवाह स्थल का प्रवेश',
  'media-illuminated-buffet': 'गर्म सजावटी रोशनी में शाम का बुफ़े',
  'media-garland-welcome': 'गेंदे और गुलाब के फूलों की माला से सजा समारोह का प्रवेश',
  'media-hall-group-portrait': 'सजे बैंक्वेट हॉल में समूह तस्वीर के लिए इकट्ठे मेहमान',
  'media-wedding-buffet': 'भारतीय विवाह समारोह में फूलों से सजा बुफ़े काउंटर',
  'media-anniversary-cake': 'मोमबत्तियों और सुनहरे रंग के साथ सालगिरह का केक टेबल',
  'media-anniversary-entrance': 'फूलों के तोरण के साथ रोशन किया गया सालगिरह समारोह का प्रवेश',
  'media-gold-white-display': 'सुनहरे और सफ़ेद रंग की सजावट के साथ विवाह प्रदर्शनी',
  'media-radha-krishna-stage': 'उत्सव के लिए सजे मंच पर राधा-कृष्ण की मूर्तियाँ',
  'media-ganesha-shrine': 'गर्म दीयों की रोशनी में गुलाबी फूलों से सजा गणेश मंदिर',
  'media-ring-box-marigolds': 'गेंदे के फूलों के बीच रखा फ़िरोज़ी रंग का रिंग बॉक्स',
  'media-pavilion-gathering': 'दिन के समारोह के लिए सजे पवेलियन में बैठे मेहमान',
  'media-dj-setup': 'विवाह हॉल के मंच पर डीजे और लाइटिंग की व्यवस्था',
  'media-floral-aisle-2': 'खंभों और लटकते फूलों से सजा चौड़ा गलियारा',
  'media-hall-aisle-opulent':
    'क्रिस्टल झूमर, फूलों की छत और लाल कालीन के साथ दोनों ओर सोफ़ों की बैठक वाला बैंक्वेट हॉल',
  'media-floral-arch-aisle':
    'लाल और सफ़ेद फूलों के मेहराबों, गोल लैंपों और सोफ़ों की कतारों के बीच चमकता दर्पण गलियारा',
  'media-night-pavilion':
    'लाल-पीले परदों, रोशन फूलों और लाउंज बैठक वाला रात का खुला पवेलियन',
  'media-night-buffet-counter':
    'पीली छतरी के नीचे गर्म डिश और परोसने वाले स्टाफ के साथ बुफ़े काउंटर',
};

export function resolveMediaAlt(media: MediaItem, language: Language): string {
  if (language !== 'hi') return media.altText;
  return MEDIA_ALT_HI[media.id] || 'देव पैलेस वेन्यू की तस्वीर';
}

export function resolveMediaCaption(media: MediaItem, language: Language): string {
  if (language !== 'hi') return media.caption || media.altText;
  return MEDIA_CAPTIONS_HI[media.id]?.caption || 'देव पैलेस वेन्यू का दृश्य';
}

export function resolveMediaCategory(media: MediaItem, language: Language): string {
  if (language !== 'hi') return media.category.replace('-', ' ');
  return MEDIA_CAPTIONS_HI[media.id]?.category || 'वेन्यू';
}
