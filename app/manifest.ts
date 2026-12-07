import type { MetadataRoute } from 'next';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

/**
 * Web app manifest. Helps browsers, Android installs and search engines
 * resolve the venue's name, colours and canonical start URL.
 */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const data = await getSiteData();
  const brand = data.business.brandName;

  return {
    name: `${brand} — ${data.business.descriptor}`.slice(0, 140),
    short_name: 'DEV PALACE',
    description: data.seo.defaultDescription,
    // Must be same-origin with the document serving the manifest, so keep it
    // relative. An absolute id derived from the CMS siteUrl triggers
    // "Manifest: property 'id' ignored, should be same origin as document"
    // whenever the site is viewed from a different origin (localhost, preview).
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#FAF8F5',
    theme_color: '#A61E50',
    lang: 'en-IN',
    dir: 'ltr',
    categories: ['event venue', 'wedding venue', 'banquet hall', 'wedding planning'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
