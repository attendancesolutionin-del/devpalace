import type { Metadata } from 'next';
import type { EventThemeKey, MediaItem, PublicSiteBootstrap } from '@/lib/shared/schemas';
import {
  LANGUAGE_CODES,
  LANGUAGE_OG_LOCALES,
  languageAlternates,
  localizedPath,
  type Language,
} from './language';
import { readRequestLanguage } from './server/request-language';
import { HOME_FAQS_HI, resolveHindiRouteSeo } from './seo-hi';
import { resolveHindiRouteKeywords, resolveRouteKeywords } from './seo-keywords';
import { resolveMediaAlt, resolveMediaCaption } from './media-hi';
import { mediaSrc } from './shared/media';
import { KHORABAR_FAQS, KHORABAR_GUIDE } from './location-content';
import { KHORABAR_FAQS_HI } from './location-content-hi';
import { resolveEventFaqs } from './event-faqs';
import { resolveEventStory } from './event-page-content';
import { resolveBlogPost } from './blog-hi';
import { getTranslatedSpace } from './spaces-hi';
import { resolveSpaceGuide } from './space-page-content';
import { resolveSpacesIndexGuide } from './spaces-index-content';
import { getTranslatedFacility } from './facilities-hi';
import { getVenueDirectionsUrl } from './venue-links';

import { DEDICATED_EVENT_ROUTES } from '@/config/site';

// Single source of truth for dedicated occasion landing routes. Re-exported
// here so existing SEO helpers keep one canonical import path.
export { DEDICATED_EVENT_ROUTES };

const ROUTE_LABELS: Record<string, string> = {
  '/about': 'About Dev Palace',
  '/gallery': 'Photo Gallery',
  '/facilities': 'Facilities',
  '/catering': 'Catering',
  '/contact': 'Contact & Location',
  '/book-now': 'Event Enquiry',
  '/privacy-policy': 'Privacy Policy',
  '/terms-and-conditions': 'Terms & Conditions',
  [KHORABAR_GUIDE.path]: 'Banquet Hall in Khorabar',
};

const ROUTE_LABELS_HI: Record<string, string> = {
  '/about': 'देव पैलेस के बारे में',
  '/gallery': 'फ़ोटो गैलरी',
  '/facilities': 'सुविधाएँ',
  '/catering': 'कैटरिंग',
  '/contact': 'संपर्क एवं पता',
  '/book-now': 'पूछताछ',
  '/privacy-policy': 'गोपनीयता नीति',
  '/terms-and-conditions': 'नियम एवं शर्तें',
  [KHORABAR_GUIDE.path]: 'खोराबर में बैंक्वेट हॉल',
};

const EVENT_BREADCRUMB_HI: Record<EventThemeKey, string> = {
  wedding: 'विवाह',
  engagement: 'सगाई',
  haldi: 'हल्दी',
  mehndi: 'मेहंदी',
  sangeet: 'संगीत',
  birthday: 'जन्मदिन',
  anniversary: 'वर्षगाँठ',
  reception: 'स्वागत समारोह',
  'baby-shower': 'शिशु स्वागत',
  corporate: 'कॉर्पोरेट',
  party: 'पार्टी',
};

export function toAbsoluteUrl(base: string, maybeRelative?: string): string | undefined {
  if (!maybeRelative) return undefined;
  if (maybeRelative.startsWith('http://') || maybeRelative.startsWith('https://')) {
    return maybeRelative;
  }
  return `${base}${maybeRelative.startsWith('/') ? '' : '/'}${maybeRelative}`;
}

// Open Graph `og:locale:alternate` values point at the other published language.
const LANGUAGES_OG_ALTERNATES: Record<Language, string[]> = {
  en: [LANGUAGE_OG_LOCALES.hi],
  hi: [LANGUAGE_OG_LOCALES.en],
};

function normalizePath(pathname: string): string {
  if (!pathname) return '/';
  const withoutQuery = pathname.split('?')[0].split('#')[0];
  if (withoutQuery.length > 1) return withoutQuery.replace(/\/+$/, '');
  return withoutQuery || '/';
}

export function resolveActiveEventTheme(
  pathname: string,
  data: PublicSiteBootstrap,
): EventThemeKey | undefined {
  const dedicatedFallback = DEDICATED_EVENT_ROUTES[pathname];
  if (dedicatedFallback) {
    const ev = data.events.find(
      (e) => e.dedicatedPath === pathname || e.themeKey === dedicatedFallback,
    );
    return ev?.themeKey ?? dedicatedFallback;
  }

  if (pathname.startsWith('/events/')) {
    const slug = pathname.slice('/events/'.length);
    const ev = data.events.find(
      (e) =>
        e.slug === slug ||
        e.dedicatedPath === pathname ||
        (slug === 'haldi-ceremony' && e.themeKey === 'haldi') ||
        ((slug === 'mehndi-celebration' || slug === 'mehndi-sangeet') &&
          e.themeKey === 'mehndi') ||
        ((slug === 'sangeet' || slug === 'sangeet-night') && e.themeKey === 'sangeet'),
    );
    if (ev) return ev.themeKey;
    if (slug.includes('haldi')) return 'haldi';
    if (slug.includes('sangeet') && !slug.includes('mehndi')) return 'sangeet';
    if (slug.includes('mehndi')) return 'mehndi';
    if (slug.includes('wedding')) return 'wedding';
    if (slug.includes('birthday')) return 'birthday';
    if (slug.includes('engagement')) return 'engagement';
    if (slug.includes('anniversary')) return 'anniversary';
    if (slug.includes('reception')) return 'reception';
  }
  return undefined;
}

function findEventForPath(pathname: string, data: PublicSiteBootstrap) {
  if (DEDICATED_EVENT_ROUTES[pathname]) {
    return data.events.find((e) => e.dedicatedPath === pathname);
  }
  if (pathname.startsWith('/events/')) {
    const slug = pathname.slice('/events/'.length);
    return data.events.find((e) => e.slug === slug || e.dedicatedPath === pathname);
  }
  return undefined;
}

function localizedEventCopy(
  event: PublicSiteBootstrap['events'][number],
  data: PublicSiteBootstrap,
  language: Language,
): { name: string; description: string } {
  if (language !== 'hi') return { name: event.title, description: event.summary };
  const story = resolveEventStory(event.themeKey, 'hi');
  const routePath = event.dedicatedPath || `/events/${event.slug}`;
  const seo = resolveHindiRouteSeo(routePath, data);
  return {
    name: story?.metaLabel || seo?.title.split('|')[0].trim() || event.title,
    description: seo?.description || event.summary,
  };
}

function localizedSpaceCopy(
  space: PublicSiteBootstrap['spaces'][number],
  language: Language,
): { name: string; description: string } {
  if (language !== 'hi') return { name: space.name, description: space.shortDescription };
  const translated = getTranslatedSpace(space.id, 'hi');
  return {
    name: translated?.name || space.name,
    description: translated?.tagline || space.shortDescription,
  };
}

function findSpaceForPath(pathname: string, data: PublicSiteBootstrap) {
  if (!pathname.startsWith('/banquet-spaces/')) return undefined;
  const slug = pathname.slice('/banquet-spaces/'.length);
  return data.spaces.find((s) => s.slug === slug);
}

function findPostForPath(pathname: string, data: PublicSiteBootstrap) {
  if (!pathname.startsWith('/blog/')) return undefined;
  const slug = pathname.slice('/blog/'.length);
  return data.blogs.find((p) => p.slug === slug);
}

function resolveRouteImage(pathname: string, data: PublicSiteBootstrap): MediaItem | undefined {
  const mediaById = new Map(data.media.map((m) => [m.id, m]));
  const fallback =
    mediaById.get(data.pages.home.heroImageId) ||
    data.media.find((m) => m.featured) ||
    data.media[0];
  const post = findPostForPath(pathname, data);
  if (post) return mediaById.get(post.featuredImageId) || fallback;
  const space = findSpaceForPath(pathname, data);
  if (space) return mediaById.get(space.imageId) || fallback;
  const event = findEventForPath(pathname, data);
  if (event) return mediaById.get(event.imageId) || fallback;
  if (pathname === '/about') return data.media[1] || fallback;
  if (pathname === '/banquet-spaces') {
    const firstSpace = data.spaces[0];
    return (firstSpace && mediaById.get(firstSpace.imageId)) || fallback;
  }
  if (pathname === '/events') {
    const firstEvent = data.events[0];
    return (firstEvent && mediaById.get(firstEvent.imageId)) || fallback;
  }
  if (pathname === '/blog') {
    const firstPost = data.blogs[0];
    return (firstPost && mediaById.get(firstPost.featuredImageId)) || fallback;
  }
  if (pathname === '/gallery') {
    const featured = data.media.find((m) => m.featured);
    return featured || fallback;
  }
  return fallback;
}

function resolvePageType(pathname: string): string {
  if (pathname === '/about') return 'AboutPage';
  if (pathname === '/contact') return 'ContactPage';
  if (pathname === '/gallery') return 'ImageGallery';
  if (pathname === '/banquet-spaces' || pathname === '/events' || pathname === '/blog') {
    return 'CollectionPage';
  }
  if (pathname === KHORABAR_GUIDE.path) return 'WebPage';
  return 'WebPage';
}

function cleanObject<T extends Record<string, unknown>>(value: T): T {
  const entries = Object.entries(value).filter(
    ([, item]) => item !== undefined && item !== null && item !== '',
  );
  return Object.fromEntries(entries) as T;
}

export interface ResolvedRouteSeo {
  title: string;
  description: string;
  noindex: boolean;
  canonicalPath: string;
  keywords: string[];
}

export function resolveRouteSeo(pathname: string, data: PublicSiteBootstrap): ResolvedRouteSeo {
  const cleanPath = normalizePath(pathname);
  const override = data.seo.pages.find(
    (page) => page.path === cleanPath || page.path === pathname,
  );
  const keywords = resolveRouteKeywords(cleanPath, data).all;

  let title = override?.title || data.seo.defaultTitle;
  let description = override?.description || data.seo.defaultDescription;
  let noindex = override?.noindex ?? false;

  if (cleanPath === '/thank-you') noindex = true;
  if (cleanPath.startsWith('/admin')) noindex = true;

  if (!override) {
    const post = findPostForPath(cleanPath, data);
    const space = findSpaceForPath(cleanPath, data);
    const event = findEventForPath(cleanPath, data);

    if (post) {
      title = post.seoTitle || `${post.title} | ${data.business.brandName}`;
      description = post.seoDescription || post.excerpt;
    } else if (space) {
      const isAcHall = space.category === 'ac-hall';
      title = isAcHall
        ? `AC Banquet Hall in ${data.business.city} | ${data.business.brandName}`
        : `Open-Air Lawn Venue in ${data.business.city} | ${data.business.brandName}`;
      description = isAcHall
        ? `Book the air-conditioned banquet hall at ${data.business.brandName} in Khorabar, ${data.business.city}, for weddings, receptions, Haldi, Mehndi and Sangeet. Date availability on enquiry.`
        : `Explore the open-air celebration lawn at ${data.business.brandName} in Khorabar, ${data.business.city}, for wedding functions, Haldi, Mehndi and Sangeet, with the AC hall nearby.`;
    } else if (event) {
      title = `${event.title} in ${data.business.city} | ${data.business.brandName}`;
      description = event.summary;
    } else if (cleanPath === KHORABAR_GUIDE.path) {
      title = `${KHORABAR_GUIDE.title} | ${data.business.brandName}`;
      description = KHORABAR_GUIDE.description;
    }
  }

  return {
    title,
    description,
    noindex,
    canonicalPath: cleanPath === '/' ? '/' : cleanPath,
    keywords,
  };
}

function buildRouteBreadcrumbs(
  pathname: string,
  base: string,
  data: PublicSiteBootstrap,
  language: Language = 'en',
): Array<{ name: string; item: string }> {
  const isHindi = language === 'hi';
  const trail: Array<{ name: string; item: string }> = [
    { name: isHindi ? 'होम' : 'Home', item: `${base}${localizedPath(language, '/')}` },
  ];
  if (pathname === '/') return trail;

  if (pathname === '/banquet-spaces') {
    trail.push({
      name: isHindi ? 'स्पेस' : 'Banquet Spaces',
      item: `${base}${localizedPath(language, '/banquet-spaces')}`,
    });
  } else if (pathname.startsWith('/banquet-spaces/')) {
    const space = findSpaceForPath(pathname, data);
    trail.push({
      name: isHindi ? 'स्पेस' : 'Banquet Spaces',
      item: `${base}${localizedPath(language, '/banquet-spaces')}`,
    });
    trail.push({
      name: space
        ? localizedSpaceCopy(space, language).name
        : isHindi
          ? 'वेन्यू स्पेस'
          : 'Venue Space',
      item: `${base}${localizedPath(language, pathname)}`,
    });
  } else if (pathname === '/events') {
    trail.push({
      name: isHindi ? 'उत्सव' : 'Celebrations & Events',
      item: `${base}${localizedPath(language, '/events')}`,
    });
  } else if (DEDICATED_EVENT_ROUTES[pathname] || pathname.startsWith('/events/')) {
    const ev = findEventForPath(pathname, data);
    trail.push({
      name: isHindi ? 'उत्सव' : 'Celebrations & Events',
      item: `${base}${localizedPath(language, '/events')}`,
    });
    trail.push({
      name: ev
        ? isHindi
          ? EVENT_BREADCRUMB_HI[ev.themeKey] || localizedEventCopy(ev, data, language).name
          : ev.title
        : isHindi
          ? 'उत्सव'
          : 'Celebration',
      item: `${base}${localizedPath(language, pathname)}`,
    });
  } else if (pathname === '/blog') {
    trail.push({
      name: isHindi ? 'जर्नल' : 'Journal',
      item: `${base}${localizedPath(language, '/blog')}`,
    });
  } else if (pathname.startsWith('/blog/')) {
    const post = findPostForPath(pathname, data);
    trail.push({
      name: isHindi ? 'जर्नल' : 'Journal',
      item: `${base}${localizedPath(language, '/blog')}`,
    });
    trail.push({
      name: post
        ? resolveBlogPost(post, language).title
        : isHindi
          ? 'लेख'
          : 'Article',
      item: `${base}${localizedPath(language, pathname)}`,
    });
  } else {
    trail.push({
      name: (isHindi ? ROUTE_LABELS_HI[pathname] : ROUTE_LABELS[pathname]) || data.business.brandName,
      item: `${base}${localizedPath(language, pathname)}`,
    });
  }
  return trail;
}

export async function buildRouteMetadata(
  pathname: string,
  data: PublicSiteBootstrap,
): Promise<Metadata> {
  const base = data.seo.siteUrl.replace(/\/+$/, '');
  const seo = resolveRouteSeo(pathname, data);
  const language = await readRequestLanguage();
  const hindiSeo = language === 'hi' ? resolveHindiRouteSeo(pathname, data) : null;
  const displayTitle = hindiSeo?.title || seo.title;
  const displayDescription = hindiSeo?.description || seo.description;
  // Each language has exactly one canonical address: English on the bare path,
  // Hindi under /hi. Both cross-reference each other through hreflang.
  const canonicalHref = `${base}${localizedPath(language, seo.canonicalPath)}`;
  const pageImage = resolveRouteImage(normalizePath(pathname), data);
  const primaryImageUrl = pageImage ? toAbsoluteUrl(base, mediaSrc(pageImage)) : undefined;
  const post = findPostForPath(normalizePath(pathname), data);
  const keywords =
    language === 'hi'
      ? resolveHindiRouteKeywords(pathname, data).all
      : seo.keywords;

  const alternateLocale = LANGUAGES_OG_ALTERNATES[language];

  const openGraphBase = {
    siteName: data.business.brandName,
    locale: LANGUAGE_OG_LOCALES[language],
    alternateLocale,
    url: canonicalHref,
    title: displayTitle,
    description: displayDescription,
    ...(primaryImageUrl
      ? {
          images: [
            {
              url: primaryImageUrl,
              width: pageImage?.width,
              height: pageImage?.height,
              type: pageImage?.mimeType,
              alt: pageImage ? resolveMediaAlt(pageImage, language) : displayTitle,
            },
          ],
        }
      : {}),
  };

  const openGraph = post
    ? {
        ...openGraphBase,
        type: 'article' as const,
        publishedTime: post.publishedAt,
        modifiedTime: post.updatedAt,
        authors: [post.authorName],
        section: post.category,
        tags: keywords,
      }
    : { ...openGraphBase, type: 'website' as const };

  return {
    title: displayTitle,
    description: displayDescription,
    keywords,
    alternates: {
      canonical: canonicalHref,
      languages: languageAlternates(base, seo.canonicalPath),
    },
    other: {
      'geo.region': 'IN-UP',
      'geo.placename': `Khorabar, ${data.business.city}`,
      'content-language': LANGUAGE_CODES[language],
    },
    authors: post ? [{ name: post.authorName, url: `${base}/blog` }] : [{ name: data.business.brandName, url: base }],
    creator: post?.authorName || data.business.brandName,
    publisher: data.business.brandName,
    ...(post ? { category: post.category } : {}),
    robots: seo.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    ...(seo.noindex
      ? {}
      : {
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large' as const,
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        }),
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title: displayTitle,
      description: displayDescription,
      ...(primaryImageUrl ? { images: [primaryImageUrl] } : {}),
    },
    verification: data.business.gscVerificationToken
      ? { google: data.business.gscVerificationToken }
      : undefined,
  };
}

function buildPostalAddress(data: PublicSiteBootstrap): Record<string, unknown> {
  return cleanObject({
    '@type': 'PostalAddress',
    streetAddress:
      data.business.streetAddress ||
      data.business.landmark ||
      'Near Sanskriti Public School & Engineering College, Rampur Tiraha, Khorabar',
    addressLocality: data.business.city,
    addressRegion: data.business.state,
    addressCountry: data.business.country,
    ...(data.business.addressVerified && data.business.pinCode
      ? { postalCode: data.business.pinCode }
      : {}),
  });
}

function buildSameAsLinks(data: PublicSiteBootstrap): string[] {
  return [
    data.business.googleBusinessProfileUrl,
    data.contact.instagramUrl,
    data.contact.facebookUrl,
    data.contact.youtubeUrl,
  ].filter((u): u is string => Boolean(u && u.trim().length > 0));
}

function buildOrganizationEntity(
  base: string,
  data: PublicSiteBootstrap,
  language: Language,
): Record<string, unknown> {
  const phone = data.contact.callablePhone;
  const sameAs = buildSameAsLinks(data);
  const description =
    language === 'hi'
      ? resolveHindiRouteSeo('/', data)?.description || data.seo.defaultDescription
      : data.seo.defaultDescription;
  return cleanObject({
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: data.business.brandName,
    alternateName: [
      `${data.business.brandName} Banquet Hall`,
      'देव पैलेस बैंक्वेट हॉल',
    ],
    url: base,
    logo: toAbsoluteUrl(base, '/icon.svg'),
    description,
    ...(data.business.ownerName ? { founder: { '@type': 'Person', name: data.business.ownerName } } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(data.contact.email ? { email: data.contact.email } : {}),
    ...(data.business.showEstablishedYear && data.business.establishedYear
      ? { foundingDate: data.business.establishedYear }
      : {}),
    address: buildPostalAddress(data),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    knowsAbout: [
      language === 'hi' ? 'बैंक्वेट हॉल बुकिंग' : 'Banquet hall bookings',
      language === 'hi' ? 'गोरखपुर में बैंक्वेट हॉल' : 'Banquet hall in Gorakhpur',
      language === 'hi' ? 'गोरखपुर में मैरिज हॉल' : 'Marriage hall in Gorakhpur',
      language === 'hi' ? 'गोरखपुर में वेडिंग वेन्यू' : 'Wedding venue in Gorakhpur',
      language === 'hi' ? 'खोराबर, गोरखपुर में बैंक्वेट हॉल' : 'Banquet hall in Khorabar, Gorakhpur',
      ...data.events.map((event) => localizedEventCopy(event, data, language).name),
      ...data.spaces.map((space) => localizedSpaceCopy(space, language).name),
    ],
    contactPoint: cleanObject({
      '@type': 'ContactPoint',
      '@id': `${base}/#contactpoint`,
      telephone: phone || undefined,
      email: data.contact.email || undefined,
      contactType: 'reservations',
      url: `${base}${localizedPath(language, '/contact')}`,
      areaServed: { '@type': 'AdministrativeArea', name: 'Uttar Pradesh, India' },
      availableLanguage: ['Hindi', 'English'],
    }),
  });
}

function buildVenueEntity(
  base: string,
  data: PublicSiteBootstrap,
  venueImages: string[],
  language: Language,
): Record<string, unknown> {
  const phone = data.contact.callablePhone;
  const sameAs = buildSameAsLinks(data);
  return cleanObject({
    '@type': ['EventVenue', 'LocalBusiness'],
    '@id': `${base}/#venue`,
    name: data.business.brandName,
    alternateName: [
      `${data.business.brandName} Banquet Hall Khorabar`,
      'देव पैलेस बैंक्वेट हॉल, खोराबर',
    ],
    description:
      language === 'hi'
        ? resolveHindiRouteSeo('/', data)?.description || data.seo.defaultDescription
        : data.seo.defaultDescription,
    url: base,
    ...(venueImages.length > 0 ? { image: venueImages } : {}),
    logo: toAbsoluteUrl(base, '/icon.svg'),
    parentOrganization: { '@id': `${base}/#organization` },
    ...(phone ? { telephone: phone } : {}),
    ...(data.contact.email ? { email: data.contact.email } : {}),
    ...(data.business.showEstablishedYear && data.business.establishedYear
      ? { foundingDate: data.business.establishedYear }
      : {}),
    address: buildPostalAddress(data),
    hasMap: getVenueDirectionsUrl(data.business),
    areaServed: [
      { '@type': 'Place', name: 'Khorabar, Gorakhpur' },
      { '@type': 'Place', name: 'Rampur Tiraha, Gorakhpur' },
      { '@type': 'Place', name: 'Deoria Road, Gorakhpur' },
      { '@type': 'City', name: data.business.city },
      { '@type': 'AdministrativeArea', name: data.business.state },
    ],
    ...(data.spaces.length > 0
      ? {
          containsPlace: data.spaces.map((space) => ({
            '@type': 'Place',
            '@id': `${base}${localizedPath(language, `/banquet-spaces/${space.slug}`)}#space`,
            name: localizedSpaceCopy(space, language).name,
            url: `${base}${localizedPath(language, `/banquet-spaces/${space.slug}`)}`,
          })),
        }
      : {}),
    ...(data.events.length > 0
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name:
              language === 'hi'
                ? `${data.business.brandName} उत्सव बुकिंग`
                : `${data.business.brandName} celebration bookings`,
            itemListElement: data.events.map((event) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                '@id': `${base}${localizedPath(language, event.dedicatedPath)}#service`,
                name: localizedEventCopy(event, data, language).name,
                description: localizedEventCopy(event, data, language).description,
                url: `${base}${localizedPath(language, event.dedicatedPath)}`,
              },
            })),
          },
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  });
}

function buildEditorialTeamEntity(base: string): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${base}/#editorial-team`,
    name: 'Dev Palace Editorial',
    url: `${base}/about`,
    parentOrganization: { '@id': `${base}/#organization` },
  };
}

function buildBlogEntity(
  base: string,
  data: PublicSiteBootstrap,
  language: Language,
  includePosts: boolean,
): Record<string, unknown> {
  const isHindi = language === 'hi';
  const blogUrl = `${base}${localizedPath(language, '/blog')}`;
  return cleanObject({
    '@type': 'Blog',
    '@id': `${blogUrl}#blog`,
    name: isHindi ? 'देव पैलेस जर्नल' : `${data.business.brandName} Journal`,
    url: blogUrl,
    description: isHindi
      ? 'गोरखपुर के परिवारों के लिए विवाह, पारिवारिक उत्सव और वेन्यू योजना पर व्यावहारिक मार्गदर्शन।'
      : 'Practical venue and celebration planning guidance for families in Gorakhpur.',
    publisher: { '@id': `${base}/#organization` },
    inLanguage: isHindi ? 'hi-IN' : 'en-IN',
    ...(includePosts
      ? {
          blogPost: data.blogs.map((blog) => {
            const schemaBlog = language === 'hi' ? resolveBlogPost(blog, 'hi') : blog;
            const postHref = `${base}${localizedPath(language, `/blog/${blog.slug}`)}`;
            const image = toAbsoluteUrl(
              base,
              data.media.find((media) => media.id === blog.featuredImageId)?.url,
            );
            return cleanObject({
              '@type': 'BlogPosting',
              '@id': `${postHref}#article`,
              headline: schemaBlog.title,
              description: schemaBlog.excerpt,
              url: postHref,
              datePublished: blog.publishedAt,
              dateModified: blog.updatedAt,
              author: { '@id': `${base}/#editorial-team` },
              inLanguage: isHindi ? 'hi-IN' : 'en-IN',
              ...(image ? { image } : {}),
              isPartOf: { '@id': `${blogUrl}#blog` },
            });
          }),
        }
      : {}),
  });
}

function buildWebPageEntity(
  canonicalHref: string,
  pageType: string,
  seo: ResolvedRouteSeo,
  data: PublicSiteBootstrap,
  pageImage: string | undefined,
  dateModified: string,
  language: Language,
): Record<string, unknown> {
  return cleanObject({
    '@type': pageType,
    '@id': `${canonicalHref}#webpage`,
    url: canonicalHref,
    name: seo.title,
    description: seo.description,
    isPartOf: { '@id': `${data.seo.siteUrl.replace(/\/+$/, '')}/#website` },
    about: { '@id': `${data.seo.siteUrl.replace(/\/+$/, '')}/#venue` },
    inLanguage: language === 'hi' ? 'hi-IN' : 'en-IN',
    dateModified,
    keywords: seo.keywords.join(', '),
    ...(pageImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: pageImage } } : {}),
    breadcrumb: { '@id': `${canonicalHref}#breadcrumb` },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '[data-speakable]'],
    },
  });
}

function buildBreadcrumbEntity(
  canonicalHref: string,
  breadcrumbs: Array<{ name: string; item: string }>,
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalHref}#breadcrumb`,
    itemListElement: breadcrumbs.map((breadcrumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: breadcrumb.name,
      item: breadcrumb.item,
    })),
  };
}

function buildItemListEntity(
  canonicalHref: string,
  name: string,
  items: Array<{ name: string; url: string; description?: string }>,
  idSuffix: string,
): Record<string, unknown> {
  return {
    '@type': 'ItemList',
    '@id': `${canonicalHref}#${idSuffix}`,
    name,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function buildVenueJsonLd(
  pathname: string,
  data: PublicSiteBootstrap,
  language: Language = 'en',
): object | null {
  const path = normalizePath(pathname);
  if (path === '/admin' || path.startsWith('/admin/')) return null;

  const base = data.seo.siteUrl.replace(/\/+$/, '');
  const englishSeo = resolveRouteSeo(path, data);
  if (englishSeo.noindex) return null;
  const hindiSeo = language === 'hi' ? resolveHindiRouteSeo(path, data) : null;
  const keywords =
    language === 'hi'
      ? resolveHindiRouteKeywords(path, data).all
      : englishSeo.keywords;
  const seo: ResolvedRouteSeo = hindiSeo
    ? {
        ...englishSeo,
        title: hindiSeo.title,
        description: hindiSeo.description,
        keywords,
      }
    : englishSeo;

  const canonicalHref = `${base}${localizedPath(language, seo.canonicalPath)}`;
  const pageImage = resolveRouteImage(path, data);
  const primaryImageUrl = pageImage ? toAbsoluteUrl(base, mediaSrc(pageImage)) : undefined;
  const venueImages = data.media
    .filter((media) => media.published)
    .slice(0, 4)
    .map((media) => toAbsoluteUrl(base, mediaSrc(media)))
    .filter((url): url is string => Boolean(url));

  const post = findPostForPath(path, data);
  const space = findSpaceForPath(path, data);
  const event = findEventForPath(path, data);
  const dateModified =
    post?.updatedAt || space?.updatedAt || event?.updatedAt || data.pages.updatedAt;

  const organizationEntity = buildOrganizationEntity(base, data, language);
  const websiteEntity = cleanObject({
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    url: base,
    name: data.business.brandName,
    description:
      language === 'hi'
        ? resolveHindiRouteSeo('/', data)?.description || data.seo.defaultDescription
        : data.seo.defaultDescription,
    publisher: { '@id': `${base}/#organization` },
    inLanguage: ['en-IN', 'hi-IN'],
  });
  const venueEntity = buildVenueEntity(base, data, venueImages, language);
  const webPageEntity = buildWebPageEntity(
    canonicalHref,
    resolvePageType(path),
    seo,
    data,
    primaryImageUrl,
    dateModified,
    language,
  );

  const breadcrumbEntity = buildBreadcrumbEntity(
    canonicalHref,
    buildRouteBreadcrumbs(path, base, data, language),
  );

  const graph: Array<Record<string, unknown>> = [
    organizationEntity,
    websiteEntity,
    venueEntity,
    webPageEntity,
    breadcrumbEntity,
  ];

  if (post || path === '/blog') {
    const blogUrl = `${base}${localizedPath(language, '/blog')}`;
    graph.push(buildEditorialTeamEntity(base));
    const blogEntity = buildBlogEntity(base, data, language, path === '/blog');
    if (post) {
      const postHref = `${base}${localizedPath(language, `/blog/${post.slug}`)}`;
      blogEntity.blogPost = [{ '@id': `${postHref}#article` }];
    }
    graph.push(blogEntity);
    if (path === '/blog') {
      webPageEntity.mainEntity = { '@id': `${blogUrl}#blog` };
    }
  }

  if (path === '/') {
    webPageEntity.mainEntity = { '@id': `${base}/#venue` };
    const homeFaqs =
      language === 'hi'
        ? HOME_FAQS_HI
        : data.faqs.map((faq) => ({ question: faq.question, answer: faq.answer }));
    if (homeFaqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalHref}#faq`,
        inLanguage: language === 'hi' ? 'hi-IN' : 'en-IN',
        mainEntity: homeFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      });
    }
  }

  if (post) {
    const postUrl = `${base}${localizedPath(language, `/blog/${post.slug}`)}`;
    const blogUrl = `${base}${localizedPath(language, '/blog')}`;
    const schemaPost = language === 'hi' ? resolveBlogPost(post, 'hi') : post;
    const featuredMedia = data.media.find((media) => media.id === post.featuredImageId);
    const image = featuredMedia ? toAbsoluteUrl(base, mediaSrc(featuredMedia)) : undefined;
    const wordCount = schemaPost.blocks.reduce((total, block) => {
      const itemWords = (block.items ?? []).reduce((sum, item) => sum + countWords(item), 0);
      return total + countWords(block.text) + itemWords;
    }, 0);

    const article = cleanObject({
      '@type': 'BlogPosting',
      '@id': `${postUrl}#article`,
      headline: schemaPost.title,
      description: schemaPost.excerpt,
      url: postUrl,
      ...(image
        ? {
            image: {
              '@type': 'ImageObject',
              '@id': `${postUrl}#primaryimage`,
              url: image,
              contentUrl: image,
              ...(featuredMedia
                ? { width: featuredMedia.width, height: featuredMedia.height }
                : {}),
              caption: schemaPost.excerpt,
              representativeOfPage: true,
            },
          }
        : {}),
      datePublished: schemaPost.publishedAt,
      dateModified: schemaPost.updatedAt,
      author: { '@id': `${base}/#editorial-team` },
      publisher: { '@id': `${base}/#organization` },
      mainEntityOfPage: { '@id': `${canonicalHref}#webpage` },
      isPartOf: { '@id': `${blogUrl}#blog` },
      articleSection: schemaPost.category,
      inLanguage: language === 'hi' ? 'hi-IN' : 'en-IN',
      isAccessibleForFree: true,
      timeRequired: `PT${schemaPost.readTimeMinutes}M`,
      keywords: seo.keywords.join(', '),
      wordCount,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', 'article p', '[data-speakable]'],
      },
    });
    graph.push(article);
    webPageEntity.mainEntity = { '@id': `${postUrl}#article` };
  } else if (space) {
    const spaceImage = toAbsoluteUrl(base,
      data.media.find((media) => media.id === space.imageId)?.url,
    );
    const spaceSchema = language === 'hi' ? getTranslatedSpace(space.id, 'hi') : null;
    const spaceName = spaceSchema?.name || space.name;
    const spaceDescription = spaceSchema?.description || space.description;
    const spaceFeatures = spaceSchema?.features || space.features;
    const spaceEntity = cleanObject({
      '@type': 'Place',
      '@id': `${canonicalHref}#space`,
      name: spaceName,
      description: spaceDescription,
      url: canonicalHref,
      ...(spaceImage ? { image: spaceImage } : {}),
      containedInPlace: { '@id': `${base}/#venue` },
      ...(spaceFeatures.length > 0
        ? {
            amenityFeature: spaceFeatures.map((feature) => ({
              '@type': 'LocationFeatureSpecification',
              name: feature,
              value: true,
            })),
          }
        : {}),
    });
    graph.push(spaceEntity);
    webPageEntity.mainEntity = { '@id': `${canonicalHref}#space` };

    const spaceGuide = resolveSpaceGuide(space.slug, language);
    if (spaceGuide && spaceGuide.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalHref}#faq`,
        name: `${spaceName} — ${language === 'hi' ? 'आम सवाल' : 'common questions'}`,
        mainEntity: spaceGuide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
        inLanguage: language === 'hi' ? 'hi-IN' : 'en-IN',
        isPartOf: { '@id': `${canonicalHref}#webpage` },
        about: { '@id': `${canonicalHref}#space` },
      });
    }
  } else if (event) {
    const eventImage = toAbsoluteUrl(base,
      data.media.find((media) => media.id === event.imageId)?.url,
    );
    const eventCopy = localizedEventCopy(event, data, language);
    const serviceEntity = cleanObject({
      '@type': 'Service',
      '@id': `${canonicalHref}#service`,
      name: eventCopy.name,
      description: eventCopy.description,
      serviceType:
        language === 'hi'
          ? 'विवाह और पारिवारिक समारोह सेवाएँ'
          : 'Wedding and celebration venue services',
      url: canonicalHref,
      ...(eventImage ? { image: eventImage } : {}),
      provider: { '@id': `${base}/#venue` },
      areaServed: [
        { '@type': 'Place', name: 'Khorabar, Gorakhpur' },
        { '@type': 'City', name: data.business.city },
      ],
      audience: {
        '@type': 'PeopleAudience',
        audienceType:
          language === 'hi'
            ? 'विवाह और पारिवारिक समारोह के मेहमान'
            : 'Wedding and family celebration guests',
      },
      keywords: seo.keywords.join(', '),
    });
    graph.push(serviceEntity);
    webPageEntity.mainEntity = { '@id': `${canonicalHref}#service` };

    const eventFaqs = DEDICATED_EVENT_ROUTES[path]
      ? resolveEventFaqs(event.themeKey, language)
      : [];
    if (eventFaqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalHref}#faq`,
        name:
          language === 'hi'
            ? `${eventCopy.name} — आम सवाल`
            : `${eventCopy.name} — common questions`,
        mainEntity: eventFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
        inLanguage: language === 'hi' ? 'hi-IN' : 'en-IN',
        isPartOf: { '@id': `${canonicalHref}#webpage` },
        about: { '@id': `${canonicalHref}#service` },
      });
      webPageEntity.mainEntity = { '@id': `${canonicalHref}#faq` };
    }
  } else if (path === '/banquet-spaces') {
    const itemList = buildItemListEntity(
      canonicalHref,
      language === 'hi' ? 'देव पैलेस के बैंक्वेट स्पेस' : 'Banquet spaces at Dev Palace',
      data.spaces.map((venueSpace) => {
        const copy = localizedSpaceCopy(venueSpace, language);
        return {
          name: copy.name,
          url: `${base}${localizedPath(language, `/banquet-spaces/${venueSpace.slug}`)}`,
          description: copy.description,
        };
      }),
      'banquet-spaces',
    );
    graph.push(itemList);
    webPageEntity.mainEntity = { '@id': `${canonicalHref}#banquet-spaces` };

    const hubFaqs = resolveSpacesIndexGuide(language).faqs;
    if (hubFaqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalHref}#faq`,
        mainEntity: hubFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      });
    }
  } else if (path === '/events') {
    const itemList = buildItemListEntity(
      canonicalHref,
      language === 'hi' ? 'देव पैलेस में आयोजित उत्सव' : 'Celebration types hosted at Dev Palace',
      data.events.map((venueEvent) => {
        const copy = localizedEventCopy(venueEvent, data, language);
        return {
          name: copy.name,
          url: `${base}${localizedPath(language, venueEvent.dedicatedPath)}`,
          description: copy.description,
        };
      }),
      'celebrations',
    );
    graph.push(itemList);
    webPageEntity.mainEntity = { '@id': `${canonicalHref}#celebrations` };
  } else if (path === '/facilities') {
    const facilities = data.facilities.filter((item) => item.published);
    if (facilities.length > 0) {
      const itemList = buildItemListEntity(
        canonicalHref,
        language === 'hi' ? 'देव पैलेस वेन्यू की सुविधाएँ' : 'Dev Palace venue facilities',
        facilities.map((facility) => {
          const translated = getTranslatedFacility(facility.id, language);
          return {
            name: translated?.title || facility.title,
            url: `${base}${localizedPath(language, '/facilities')}#${facility.id}`,
            description: translated?.description || facility.description,
          };
        }),
        'facilities',
      );
      graph.push(itemList);
      webPageEntity.mainEntity = { '@id': `${canonicalHref}#facilities` };
    }
  } else if (path === '/gallery') {
    const galleryMedia = data.media.filter((media) => media.published);
    if (galleryMedia.length > 0) {
      const imageGallery = {
        '@type': 'ImageGallery',
        '@id': `${canonicalHref}#gallery`,
        name:
          language === 'hi'
            ? 'देव पैलेस फ़ोटो गैलरी — खोराबर, गोरखपुर'
            : `DEV PALACE photo gallery — ${data.business.city}`,
        url: canonicalHref,
        inLanguage: language === 'hi' ? 'hi-IN' : 'en-IN',
        image: galleryMedia.map((media) => ({
          '@type': 'ImageObject',
          '@id': `${canonicalHref}#${media.id}`,
          contentUrl: toAbsoluteUrl(base, mediaSrc(media)),
          name: resolveMediaAlt(media, language),
          description: resolveMediaCaption(media, language),
          width: media.width,
          height: media.height,
        })),
      };
      graph.push(imageGallery);
      webPageEntity.mainEntity = { '@id': `${canonicalHref}#gallery` };
    }
  } else if (path === '/contact') {
    const contactPoint = cleanObject({
      '@type': 'ContactPoint',
      '@id': `${canonicalHref}#contactpoint`,
      telephone: data.contact.callablePhone || undefined,
      email: data.contact.email || undefined,
      contactType: 'reservations',
      areaServed: 'IN-UP',
      availableLanguage: ['Hindi', 'English'],
    });
    graph.push(contactPoint);
    webPageEntity.mainEntity = { '@id': `${canonicalHref}#contactpoint` };
  } else if (path === KHORABAR_GUIDE.path) {
    const locationFaqs = language === 'hi' ? KHORABAR_FAQS_HI : KHORABAR_FAQS;
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalHref}#faq`,
      mainEntity: locationFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
    webPageEntity.mainEntity = { '@id': `${canonicalHref}#faq` };
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
