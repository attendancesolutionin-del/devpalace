import type { ContactSettings } from './shared/schemas';
import type { Language } from './language';

export type ContactCta = 'call' | 'whatsapp';

export interface ContactMessageContext {
  pageSlug?: string;
  pageLabel?: string;
}

/**
 * Public WhatsApp helpers.
 *
 * The CMS keeps a separate WhatsApp number, but older venues often only fill in
 * the calling number. Falling back keeps the contact actions working either way.
 */
export function resolveWhatsAppNumber(contact: ContactSettings): string {
  return normalizeWhatsAppNumber(contact.whatsappNumber || contact.callablePhone);
}

/** Normalises Indian / international numbers into the digits-only wa.me format. */
export function normalizeWhatsAppNumber(raw: string): string {
  let digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = `91${digits.slice(1)}`;
  } else if (digits.length === 10) {
    digits = `91${digits}`;
  }
  return digits;
}

/** Routes a tap through /api/public contact analytics; the link still opens instantly. */
export function trackContactCta(
  kind: 'call' | 'whatsapp',
  language: 'en' | 'hi',
  pageSlug: string,
): void {
  try {
    void fetch('/api/public/contact-cta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, language, pageSlug }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics is best-effort and must never interrupt the call button.
  }
}

const GREETING_BY_LANGUAGE: Record<Language, string> = {
  en: 'Namaste',
  hi: 'नमस्ते',
};

function greetingPrefix(language: Language, brandName: string): string {
  return `${GREETING_BY_LANGUAGE[language]} ${brandName}`;
}

/**
 * Friendly, ready-to-send first message a visitor arrives with in WhatsApp.
 * It is deliberately short, grammatically clean, and already mentions the page
 * so the venue team knows what the visitor was looking at.
 */
export function buildGeneralWhatsAppMessage(
  brandName: string,
  language: Language,
  context: ContactMessageContext = {},
): string {
  const page = (context.pageLabel || '').trim();
  const pageSlug = (context.pageSlug || '').trim();
  if (language === 'hi') {
    const where = page && pageSlug ? ` (${page} पेज)` : '';
    return [
      `${greetingPrefix('hi', brandName)} 🙏`,
      `मैंने आपकी वेबसाइट${where} देखी और मुझे वेन्यू बुकिंग के बारे में जानकारी चाहिए।`,
      'क्या आप तारीख की उपलब्धता, क्षमता और बुकिंग की प्रक्रिया बता सकते हैं?',
      'धन्यवाद!',
    ].join('\n');
  }
  const where = page && pageSlug ? ` (the ${page} page)` : '';
  return [
    `${greetingPrefix('en', brandName)} 🙏`,
    `I came across your website${where} and I am interested in booking your venue for an event.`,
    'Could you please share the available dates, guest capacity, and the booking process?',
    'Thank you!',
  ].join('\n');
}

/** Short message used when a visitor asks about one specific celebration page. */
export function buildCelebrationWhatsAppMessage(
  brandName: string,
  language: Language,
  subject: string,
): string {
  const clean = subject.trim();
  if (language === 'hi') {
    return [
      `${greetingPrefix('hi', brandName)} 🙏`,
      `मैं आपकी वेबसाइट पर ${clean} के बारे में देख रहा/रही था/थी और इसकी बुकिंग में मेरी रुचि है।`,
      'कृपया उपलब्ध तारीखें, क्षमता और बुकिंग की प्रक्रिया बताते हैं।',
      'धन्यवाद!',
    ].join('\n');
  }
  return [
    `${greetingPrefix('en', brandName)} 🙏`,
    `I was reading about ${clean} on your website and I am interested in booking it.`,
    'Could you please share the available dates, capacity, and how the booking works?',
    'Thank you!',
  ].join('\n');
}

/** Public page slug for analytics, without the language prefix. */
export function normalizePageSlug(pathname: string): string {
  let value = (pathname || '').split('?')[0].split('#')[0].trim();
  if (!value.startsWith('/')) value = `/${value}`;
  if (value === '/hi' || value.startsWith('/hi/')) value = value.slice(3) || '/';
  value = value.replace(/\/{2,}/g, '/');
  if (value.length > 1) value = value.replace(/\/+$/, '');
  return value || '/';
}

export function buildWhatsAppUrl(number: string, message?: string): string {
  const digits = normalizeWhatsAppNumber(number);
  if (!digits) return '';
  const query = message && message.trim() ? `?text=${encodeURIComponent(message.trim())}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function formatEnquiryDate(value: string): string {
  const raw = (value || '').trim();
  if (!raw) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return raw;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[Number(match[2]) - 1];
  if (!month) return raw;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

export interface EnquiryWhatsAppPayload {
  name: string;
  mobile: string;
  email?: string;
  eventType: string;
  preferredDate?: string;
  guestCount?: string;
  venuePreference?: string;
  cateringPreference?: string;
  message?: string;
  venueName?: string;
  language?: Language;
  pageSlug?: string;
}

const ENQUIRY_LABELS: Record<Language, Record<string, string>> = {
  en: {
    heading: 'Event Enquiry',
    name: 'Name',
    mobile: 'Mobile',
    email: 'Email',
    occasion: 'Occasion',
    date: 'Preferred date',
    guests: 'Approx. guests',
    space: 'Space preference',
    catering: 'Catering',
    notes: 'Notes',
    footer: 'Sent from the website',
  },
  hi: {
    heading: 'इवेंट पूछताछ',
    name: 'नाम',
    mobile: 'मोबाइल',
    email: 'ईमेल',
    occasion: 'समारोह',
    date: 'पसंदीदा तारीख',
    guests: 'अनुमानित मेहमान',
    space: 'स्पेस पसंद',
    catering: 'कैटरिंग',
    notes: 'अतिरिक्त जानकारी',
    footer: 'वेबसाइट से भेजा गया',
  },
};

/** Formats a submitted enquiry as a tidy, labelled WhatsApp message. */
export function buildEnquiryWhatsAppMessage(payload: EnquiryWhatsAppPayload): string {
  const language: Language = payload.language === 'hi' ? 'hi' : 'en';
  const labels = ENQUIRY_LABELS[language];
  const lines: string[] = [];
  const add = (label: string, value?: string) => {
    const clean = (value || '').trim();
    if (clean) lines.push(`*${label}:* ${clean}`);
  };

  const brand = (payload.venueName || '').trim();
  const heading = brand ? `${labels.heading} — ${brand}` : labels.heading;
  const greeting =
    language === 'hi'
      ? `नमस्ते ${brand || ''} टीम 🙏 मुझे वेन्यू बुकिंग के बारे में जानकारी चाहिए।`.replace(/\s+/g, ' ')
      : `Hello ${brand || 'team'} 🙏 I would like to enquire about booking your venue.`.replace(/\s+/g, ' ');

  lines.push(`*${heading}*`);
  lines.push(greeting);
  lines.push('────────────────────');
  add(labels.name, payload.name);
  add(labels.mobile, payload.mobile);
  add(labels.email, payload.email);
  add(labels.occasion, payload.eventType);
  add(labels.date, formatEnquiryDate(payload.preferredDate || ''));
  add(labels.guests, payload.guestCount);
  add(labels.space, payload.venuePreference);
  add(labels.catering, payload.cateringPreference);
  add(labels.notes, payload.message);
  lines.push('────────────────────');
  const slug = (payload.pageSlug || '').trim();
  lines.push(slug && slug !== '/' ? `${labels.footer}: ${slug}` : labels.footer);
  return lines.join('\n');
}
