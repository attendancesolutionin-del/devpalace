import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/config/site';
import { SeoRepository } from '@/lib/server/jsonStore';

export const dynamic = 'force-dynamic';

const PRIVATE_PATHS = ['/admin', '/api/'];
// NOTE: /thank-you is intentionally crawlable but ships `noindex` metadata and
// an X-Robots-Tag header; blocking it in robots.txt would hide that signal.

// AI answer engines and search crawlers that should be able to read the
// public venue pages, blog and structured data. Private routes stay blocked.
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent',
];

// Dynamic robots.txt driven by the CMS site URL
export default async function robots(): Promise<MetadataRoute.Robots> {
  let siteUrl = SITE_URL;
  try {
    const seo = await SeoRepository.get();
    siteUrl = seo.siteUrl.replace(/\/+$/, '');
  } catch {
    // fall back to the production domain
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: PRIVATE_PATHS,
      },
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: PRIVATE_PATHS,
      })),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
