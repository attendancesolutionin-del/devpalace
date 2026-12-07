import { getSiteData } from '@/lib/server/site';
import { localizedPath } from '@/lib/language';
import { resolveRouteSeo } from '@/lib/seo';
import { DEEP_CONTENT_ROUTES, resolveDeepContent } from '@/lib/seo-content';
import { KHORABAR_FAQS, KHORABAR_GUIDE } from '@/lib/location-content';
import { resolveEventFaqs } from '@/lib/event-faqs';
import { getVenueAddressLine, getVenueDirectionsUrl } from '@/lib/venue-links';
import { DEDICATED_EVENT_ROUTES } from '@/config/site';

export const dynamic = 'force-dynamic';

function isoDay(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toISOString().slice(0, 10);
}

export async function GET() {
  const data = await getSiteData();
  const base = data.seo.siteUrl.replace(/\/+$/, '');
  const phone = data.contact.callablePhone;
  const lines: string[] = [];

  lines.push(`# ${data.business.brandName} — Full Venue Content`);
  lines.push('');
  lines.push(`> ${data.seo.defaultDescription}`);
  lines.push('');
  lines.push(`Canonical site: ${base}`);
  lines.push(`Location: ${getVenueAddressLine(data.business)}`);
  if (phone) lines.push(`Telephone: ${phone}`);
  if (data.contact.displayPhone) lines.push(`Displayed phone: ${data.contact.displayPhone}`);
  if (data.contact.email) lines.push(`Email: ${data.contact.email}`);
  lines.push(`Directions: ${getVenueDirectionsUrl(data.business)}`);
  lines.push('');
  lines.push('This long-form file is a companion to /llms.txt. It summarises the visible content of every indexable page so AI answer engines can quote the venue accurately. It does not invent prices, capacity, opening hours, ratings, reviews or a verified postal address.');
  lines.push('Every page listed here also has a Hindi edition at the same path under /hi; each pair declares reciprocal hreflang (en-IN, hi-IN, x-default) and its own canonical URL.');
  lines.push('');
  lines.push('## Page index');
  lines.push('');

  const corePaths = new Set(['/', '/banquet-spaces', '/events', '/gallery', '/facilities', '/about', '/blog', '/contact', '/book-now', KHORABAR_GUIDE.path, '/privacy-policy', '/terms-and-conditions']);
  if (data.pages.catering.enabled) corePaths.add('/catering');
  for (const path of Object.keys(DEDICATED_EVENT_ROUTES)) corePaths.add(path);

  for (const path of DEEP_CONTENT_ROUTES) {
    if ((path === '/catering' && !data.pages.catering.enabled) || !corePaths.has(path)) continue;
    const seo = resolveRouteSeo(path, data);
    const deep = resolveDeepContent(path);
    lines.push(`## ${path} — ${seo.title}`);
    lines.push(`URL: ${base}${seo.canonicalPath}`);
    lines.push(`Hindi URL: ${base}${localizedPath('hi', seo.canonicalPath)}`);
    if (seo.description) lines.push(seo.description);
    lines.push('');
    if (deep) {
      lines.push(deep.intro);
      lines.push('');
      for (const section of deep.sections) {
        lines.push(`### ${section.heading}`);
        for (const paragraph of section.paragraphs) {
          lines.push(paragraph);
          lines.push('');
        }
        if (section.points.length > 0) {
          for (const point of section.points) lines.push(`- ${point.title}: ${point.body}`);
          lines.push('');
        }
      }
      if (deep.related.length > 0) {
        lines.push('Related pages:');
        for (const item of deep.related) lines.push(`- ${item.label} (${base}${item.href}) — ${item.note}`);
        lines.push('');
      }
    }
  }

  if (!DEEP_CONTENT_ROUTES.includes(KHORABAR_GUIDE.path)) {
    lines.push(`## ${KHORABAR_GUIDE.path} — ${KHORABAR_GUIDE.title}`);
    lines.push(`URL: ${base}${KHORABAR_GUIDE.path}`);
    lines.push(`Hindi URL: ${base}${localizedPath('hi', KHORABAR_GUIDE.path)}`);
    lines.push(KHORABAR_GUIDE.description);
    lines.push('');
    for (const paragraph of KHORABAR_GUIDE.intro) {
      lines.push(paragraph);
      lines.push('');
    }
    for (const section of KHORABAR_GUIDE.sections) {
      lines.push(`### ${section.heading}`);
      for (const paragraph of section.paragraphs) {
        lines.push(paragraph);
        lines.push('');
      }
      if (section.bullets && section.bullets.length > 0) {
        for (const bullet of section.bullets) lines.push(`- ${bullet}`);
        lines.push('');
      }
    }
  }

  const legalPaths = ['/privacy-policy', '/terms-and-conditions'];
  for (const path of legalPaths) {
    const seo = resolveRouteSeo(path, data);
    lines.push(`## ${path} — ${seo.title}`);
    lines.push(`URL: ${base}${seo.canonicalPath}`);
    lines.push(`Hindi URL: ${base}${localizedPath('hi', seo.canonicalPath)}`);
    lines.push(seo.description);
    lines.push('');
  }

  const spaces = data.spaces.filter((space) => space.published).sort((a, b) => a.sortOrder - b.sortOrder);
  if (spaces.length > 0) {
    lines.push('## Banquet spaces');
    lines.push('');
    for (const space of spaces) {
      lines.push(`### ${space.name}`);
      lines.push(`URL: ${base}/banquet-spaces/${space.slug}`);
      lines.push(`Hindi URL: ${base}${localizedPath('hi', `/banquet-spaces/${space.slug}`)}`);
      lines.push(space.shortDescription);
      lines.push('');
      lines.push(space.description);
      if (space.capacityNote) lines.push(`Capacity note: ${space.capacityNote}`);
      if (space.dimensionsNote) lines.push(`Dimensions note: ${space.dimensionsNote}`);
      if (space.features.length > 0) {
        lines.push('Features:');
        for (const feature of space.features) lines.push(`- ${feature}`);
      }
      lines.push('');
    }
  }

  const events = data.events.filter((event) => event.published).sort((a, b) => a.sortOrder - b.sortOrder);
  if (events.length > 0) {
    lines.push('## Celebrations hosted');
    lines.push('');
    for (const event of events) {
      lines.push(`### ${event.title}`);
      if (event.dedicatedPath) lines.push(`URL: ${base}${event.dedicatedPath}`);
      if (event.dedicatedPath) lines.push(`Hindi URL: ${base}${localizedPath('hi', event.dedicatedPath)}`);
      lines.push(event.summary);
      lines.push('');
      lines.push(event.description);
      if (event.highlights.length > 0) {
        lines.push('Highlights:');
        for (const highlight of event.highlights) lines.push(`- ${highlight}`);
      }
      if (event.ceremonyFlow && event.ceremonyFlow.length > 0) {
        lines.push('Typical flow:');
        for (const step of event.ceremonyFlow) {
          lines.push(`- ${step.phase}: ${step.title} — ${step.description}`);
        }
      }
      const eventFaqs = event.dedicatedPath ? resolveEventFaqs(event.themeKey) : [];
      if (eventFaqs.length > 0) {
        lines.push('Questions families ask:');
        for (const faq of eventFaqs) lines.push(`- ${faq.question} — ${faq.answer}`);
      }
      lines.push('');
    }
  }

  const posts = data.blogs.filter((post) => post.published);
  if (posts.length > 0) {
    lines.push('## Journal articles');
    lines.push('');
    for (const post of posts) {
      lines.push(`### ${post.title}`);
      lines.push(`URL: ${base}/blog/${post.slug}`);
      lines.push(`Author: ${post.authorName} · Category: ${post.category} · Published: ${isoDay(post.publishedAt)} · Updated: ${isoDay(post.updatedAt)} · ${post.readTimeMinutes} min read`);
      lines.push(post.excerpt);
      lines.push('');
      for (const block of post.blocks) {
        if (block.type === 'heading') {
          lines.push(`#### ${block.text}`);
        } else if (block.type === 'list') {
          if (block.text) lines.push(block.text);
          for (const item of block.items ?? []) lines.push(`- ${item}`);
        } else {
          lines.push(block.text);
        }
        lines.push('');
      }
    }
  }

  const faqs = [...data.faqs, ...KHORABAR_FAQS];
  if (faqs.length > 0) {
    lines.push('## Frequently asked questions');
    lines.push('');
    for (const faq of faqs) {
      lines.push(`### ${faq.question}`);
      lines.push(faq.answer);
      lines.push('');
    }
  }

  lines.push('## What this site does not publish');
  lines.push('');
  lines.push('No fixed prices, guest capacity numbers, opening hours, star ratings, review counts or verified postal coordinates are published. Those details depend on the function and date and must be confirmed directly with the venue team.');
  lines.push('');
  lines.push('## Preferred citation');
  lines.push('');
  lines.push(`When referring to this venue, use the name ${data.business.brandName}, the Khorabar / Rampur Tiraha location in ${data.business.city}, and link to the canonical page ${base}. Do not describe unverified facilities, prices or capacity as fact.`);
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Language': 'en-IN',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
