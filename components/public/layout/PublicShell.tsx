import React from 'react';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { PageFade } from './PageFade';
import { SeoDeepContent } from '../pages/SeoDeepContent';
import { buildVenueJsonLd, resolveActiveEventTheme } from '@/lib/seo';
import { readRequestLanguage } from '@/lib/server/request-language';
import { LanguageProvider } from '@/lib/i18n';
import type { PublicSiteBootstrap } from '@/lib/shared/schemas';

export default async function PublicShell({
  data,
  pathname,
  children,
}: {
  data: PublicSiteBootstrap;
  pathname: string;
  children: React.ReactNode;
}) {
  const activeEventTheme = resolveActiveEventTheme(pathname, data);
  const language = await readRequestLanguage();
  // A 404 page must not advertise structured data for a page that does not exist.
  const jsonLd =
    pathname === '/404' ? null : buildVenueJsonLd(pathname, data, language);

  return (
    <LanguageProvider initialLanguage={language}>
      <div
        data-event-theme={activeEventTheme}
        style={{
          backgroundImage: 'var(--event-canvas-grad)',
        }}
        className="min-h-screen flex flex-col bg-[var(--event-canvas)] text-[var(--event-text)] transition-colors duration-300"
      >
        {jsonLd ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        ) : null}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--dp-white)] focus:px-5 focus:py-3 focus:text-[14px] focus:font-semibold focus:text-[var(--dp-berry-dark)] focus:shadow-lg"
        >
          {language === 'hi' ? 'मुख्य सामग्री पर जाएँ' : 'Skip to main content'}
        </a>
        <SiteHeader brandName={data.business.brandName} contact={data.contact} />
        <main id="main-content" className="flex-1">
          <PageFade>{children}</PageFade>
          <SeoDeepContent data={data} pathname={pathname} />
        </main>
        <SiteFooter data={data} />
      </div>
    </LanguageProvider>
  );
}
