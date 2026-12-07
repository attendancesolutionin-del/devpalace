'use client';

import React from 'react';
import { ArrowRight, Clock, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { BrandImage, HeroSecondaryButton, PhotoHero, PrimaryButton, getVenueDirectionsUrl } from '../ui/BrandUi';
import { EnquiryForm } from '../forms/EnquiryForm';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { AppLink, useRouter } from '../../../lib/app-nav';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  normalizePageSlug,
  resolveWhatsAppNumber,
  trackContactCta,
} from '../../../lib/whatsapp';
import { contactCtaPageLabel } from '../../../lib/contact-analytics-copy';
import { useLanguage } from '../../../lib/i18n';
import { getVenueLandmark } from '../../../lib/site-copy';
import type { MediaItem, PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function EnquiryPage({
  data,
  mode,
}: {
  data: PublicSiteBootstrap;
  mode: 'contact' | 'book-now';
}) {
  const { search, pathname } = useRouter();
  const { language } = useLanguage();
  const params = new URLSearchParams(search);
  const defaultEvent = params.get('event') || '';
  const defaultSpace = params.get('space') || '';
  const { business, contact, media } = data;
  const heroPhoto = media.find((m) => m.category === 'banquet-hall') || media[0];
  const directionsUrl = getVenueDirectionsUrl(business);
  const isHindi = language === 'hi';
  const pageSlug = normalizePageSlug(pathname);
  const whatsappHref = buildWhatsAppUrl(
    resolveWhatsAppNumber(contact),
    buildGeneralWhatsAppMessage(business.brandName, language, {
      pageSlug,
      pageLabel: contactCtaPageLabel(pageSlug, language),
    }),
  );
  const callHref =
    contact.showCallButton && contact.callablePhone ? `tel:${contact.callablePhone}` : '';
  const onCallClick = () => trackContactCta('call', language, pageSlug);
  const onWhatsappClick = () => trackContactCta('whatsapp', language, pageSlug);

  const copy = isHindi
    ? {
        home: 'होम',
        breadcrumb: mode === 'contact' ? 'संपर्क और पता' : 'इवेंट पूछताछ',
        eyebrow: mode === 'contact' ? 'संपर्क · देव पैलेस, खोराबर' : 'इवेंट पूछताछ · खोराबर',
        title:
          mode === 'contact'
            ? 'वेन्यू देखना है या सीधे बात करनी है? हम यहीं हैं।'
            : 'अपनी पसंदीदा तारीख के बारे में पूछें।',
        description:
          'नीचे अपने समारोह की जानकारी भेजें या फ़ोन करें। फ़ॉर्म भरने से तारीख अपने आप आरक्षित नहीं होती — देव पैलेस टीम उपलब्धता की पुष्टि अलग से करती है।',
        contactHeading: 'वेन्यू संपर्क विवरण',
        since: 'खोराबर, गोरखपुर के परिवारों के साथ',
        citySuffix: '',
        phone: 'पूछताछ के लिए फ़ोन',
        email: 'ईमेल',
        visiting: 'मिलने का समय',
        call: 'कॉल करें',
        callLabel: 'वेन्यू पर कॉल करें',
        whatsappLabel: 'सीधी बातचीत',
        talkEyebrow: 'सीधे वेन्यू टीम से बात करें',
        talkBody:
          'तारीख की उपलब्धता कॉल या व्हाट्सऐप संदेश से सबसे जल्दी पुष्टि होती है। अपना नाम, समारोह और पसंदीदा तारीख भेजें — टीम विकल्प बताएगी।',
        directions: 'खोराबर का रास्ता देखें',
        whatsapp: 'व्हाट्सऐप पर संदेश भेजें',
        mapTitle: 'देव पैलेस का नक्शा',
        formHeading: 'इवेंट पूछताछ भेजें',
        formBody:
          'ज़रूरी जानकारी के आगे चिह्न है। हम उपलब्धता पर बात करने और वेन्यू देखने का समय तय करने के लिए संपर्क करेंगे।',
      }
    : {
        home: 'Home',
        breadcrumb: mode === 'contact' ? 'Contact & Location' : 'Event Enquiry',
        eyebrow: mode === 'contact' ? 'CONTACT DEV PALACE · KHORABAR' : 'EVENT ENQUIRY · KHORABAR',
        title:
          mode === 'contact'
            ? 'Contact and directions: banquet hall in Khorabar, Gorakhpur.'
            : 'Ask about your date at Dev Palace, Khorabar, Gorakhpur.',
        description:
          'Share your event details below or call directly. Submitting an enquiry does not automatically reserve a date; the Dev Palace team confirms availability separately.',
        contactHeading: 'Venue Contact Details',
        since: 'Serving Khorabar &',
        citySuffix: 'since 2005',
        phone: 'Enquiry Telephone',
        email: 'Email',
        visiting: 'Visiting Hours',
        call: 'Call',
        callLabel: 'Call the venue',
        whatsappLabel: 'Quick chat',
        talkEyebrow: 'TALK TO THE VENUE DIRECTLY',
        talkBody:
          'Date availability is best confirmed over a call or a quick WhatsApp message. Share your name, function and preferred date, and the team will reply with options.',
        directions: 'Open Khorabar Directions',
        whatsapp: 'Message via WhatsApp',
        mapTitle: 'Dev Palace Location Map',
        formHeading: 'Send an Event Enquiry',
        formBody:
          'Required fields are marked clearly. We will reach out to discuss space availability and arrange a visit.',
      };

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={heroPhoto}
        fallbackLabel="देव पैलेस बैंक्वेट हॉल, गोरखपुर"
        breadcrumbs={[
          { label: copy.home, to: '/' },
          { label: copy.breadcrumb },
        ]}
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        metaSlot={
          <p className="text-[13px] text-[#E8C98C]">
            {business.brandName} · रामपुर तिराहा, खोराबर, {business.city}
            {business.showEstablishedYear && business.establishedYear
              ? ` · ${business.establishedYear} से`
              : ''}
          </p>
        }
      />

      <section className="pt-8 sm:pt-10">
        <div className="dp-container">
          <div className="rounded-[18px] border border-[var(--dp-border)] bg-[var(--dp-white)] p-5 sm:p-6 shadow-[var(--dp-shadow-xs)]">
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-5 md:items-center">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dp-gold-text)]">
                  {copy.talkEyebrow}
                </p>
                <p className="mt-1 text-[15px] leading-[1.6] text-[var(--dp-text-secondary)]">
                  {copy.talkBody}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:justify-end">
                {callHref ? (
                  <a
                    href={callHref}
                    onClick={onCallClick}
                    aria-label={`${copy.call}: ${contact.displayPhone}`}
                    className="group flex items-center gap-3 min-h-[56px] rounded-[14px] border border-[var(--dp-border)] bg-[var(--dp-ivory)] px-4 py-2.5 hover:border-[var(--dp-gold)] transition-colors"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--dp-berry)]/12 text-[var(--dp-berry-dark)] group-hover:bg-[var(--dp-berry)]/20">
                      <Phone className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dp-text-secondary)]">
                        {copy.callLabel}
                      </span>
                      <span className="block text-[15px] font-semibold text-[var(--dp-text)] break-words">
                        {contact.displayPhone || copy.call}
                      </span>
                    </span>
                  </a>
                ) : null}
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    onClick={onWhatsappClick}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={copy.whatsapp}
                    className="group flex items-center gap-3 min-h-[56px] rounded-[14px] border border-[#25D366]/35 bg-[#25D366]/10 px-4 py-2.5 hover:border-[#25D366] hover:bg-[#25D366]/16 transition-colors"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                      <WhatsAppIcon className="w-[19px] h-[19px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0B5B3A]/80">
                        {copy.whatsappLabel}
                      </span>
                      <span className="block text-[15px] font-semibold text-[#0B5B3A]">
                        {copy.whatsapp}
                      </span>
                    </span>
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="dp-section pt-8 sm:pt-12">
        <div className="dp-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-[var(--dp-white)] rounded-[16px] border border-[var(--dp-border)] p-5 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-[22px] sm:text-[26px] font-semibold leading-[1.2] text-[var(--dp-text)]">
                  {copy.contactHeading}
                </h2>
                {business.showEstablishedYear && business.establishedYear ? (
                  <p className="text-[13px] font-medium text-[var(--dp-gold-text)] mt-1">
                    {isHindi ? copy.since : `${copy.since} ${business.city} ${copy.citySuffix}`}
                    {isHindi && business.showEstablishedYear ? ` ${business.establishedYear} से` : ''}
                  </p>
                ) : null}
              </div>

              <div className="flex items-start gap-3 text-[15px] text-[var(--dp-text-secondary)]">
                <MapPin className="w-5 h-5 text-[var(--dp-berry)] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--dp-text)]">{business.brandName}</p>
                  {business.addressVerified && business.streetAddress ? (
                    <p>
                      {business.streetAddress}
                      {business.pinCode ? ` - ${business.pinCode}` : ''}, {business.city}, {business.state}
                    </p>
                  ) : (
                    <p>{getVenueLandmark(language, business.landmark || 'Rampur Tiraha, Khorabar')}</p>
                  )}
                </div>
              </div>

              {contact.displayPhone ? (
                <div className="flex items-start gap-3 text-[15px] text-[var(--dp-text-secondary)]">
                  <Phone className="w-5 h-5 text-[var(--dp-berry)] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--dp-text)]">{copy.phone}</p>
                    {contact.showCallButton && contact.callablePhone ? (
                      <a href={`tel:${contact.callablePhone}`} onClick={onCallClick} className="text-[var(--dp-berry-dark)] font-medium hover:underline">
                        {contact.displayPhone}
                      </a>
                    ) : (
                      <p>{contact.displayPhone}</p>
                    )}
                  </div>
                </div>
              ) : null}

              {contact.email ? (
                <div className="flex items-start gap-3 text-[15px] text-[var(--dp-text-secondary)]">
                  <Mail className="w-5 h-5 text-[var(--dp-berry)] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--dp-text)]">{copy.email}</p>
                    <a href={`mailto:${contact.email}`} className="text-[var(--dp-berry-dark)] hover:underline">
                      {contact.email}
                    </a>
                  </div>
                </div>
              ) : null}

              {contact.openingHours ? (
                <div className="flex items-start gap-3 text-[15px] text-[var(--dp-text-secondary)]">
                  <Clock className="w-5 h-5 text-[var(--dp-berry)] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--dp-text)]">{copy.visiting}</p>
                    <p>{contact.openingHours}</p>
                  </div>
                </div>
              ) : null}

              <div className="pt-2 flex flex-wrap gap-3">
                {callHref ? (
                  <a
                    href={callHref}
                    onClick={onCallClick}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-[13.5px] sm:text-[14px] font-semibold dp-btn-ceremony hover:-translate-y-0.5 transition-all duration-150"
                  >
                    <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 break-words">{copy.call} {contact.displayPhone}</span>
                  </a>
                ) : null}
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    onClick={onWhatsappClick}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={copy.whatsapp}
                    title={copy.whatsapp}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full border border-[#25D366]/45 bg-[#25D366]/12 text-[13.5px] sm:text-[14px] font-semibold text-[#0B5B3A] hover:bg-[#25D366]/20 hover:border-[#25D366] transition-colors"
                  >
                    <WhatsAppIcon className="w-[18px] h-[18px] shrink-0" />
                    <span>{copy.whatsapp}</span>
                  </a>
                ) : null}
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--dp-border)] bg-[var(--dp-ivory)] text-[13.5px] sm:text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:border-[var(--dp-gold)] transition-colors"
                >
                  <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.directions}</span>
                </a>
              </div>
            </div>

            {business.addressVerified && contact.mapEmbedUrl ? (
              <div className="rounded-[16px] overflow-hidden border border-[var(--dp-border)] bg-[var(--dp-white)] aspect-[4/3]">
                <iframe
                  title={copy.mapTitle}
                  src={contact.mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : null}
          </aside>

          <div className="lg:col-span-7 bg-[var(--dp-white)] rounded-[18px] border border-[var(--dp-border)] p-5 sm:p-9 shadow-[var(--dp-shadow-sm)]">
            <h2 className="font-display text-[24px] sm:text-[30px] font-semibold leading-[1.15] text-[var(--dp-text)] mb-2">
              {copy.formHeading}
            </h2>
            <p className="text-[14px] text-[var(--dp-text-secondary)] mb-6">{copy.formBody}</p>
            <EnquiryForm
              spaces={data.spaces}
              events={data.events}
              pages={data.pages}
              defaultEventType={defaultEvent}
              defaultVenuePreference={defaultSpace}
              whatsappNumber={resolveWhatsAppNumber(contact)}
              venueName={business.brandName}
              autoOpenWhatsApp
            />
          </div>
        </div>
      </section>
    </div>
  );
}
