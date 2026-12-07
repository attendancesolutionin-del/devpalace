import type { Metadata, Viewport } from 'next';
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Manrope,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
} from 'next/font/google';
import { getSiteData } from '@/lib/server/site';
import { resolveRouteSeo } from '@/lib/seo';
import { readRequestLanguage } from '@/lib/server/request-language';
import { LANGUAGE_CODES } from '@/lib/language';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

// Latin faces carry no Devanagari glyphs, so Hindi text would otherwise fall
// back to whatever the device happens to have. These two are appended to the
// Hindi font stacks in globals.css and are never fetched on English pages.
const devanagariSans = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '700'],
  variable: '--font-devanagari-sans',
  display: 'swap',
});

const devanagariSerif = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  weight: ['600'],
  variable: '--font-devanagari-serif',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF8F5' },
    { media: '(prefers-color-scheme: dark)', color: '#161114' },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  const seo = resolveRouteSeo('/', data);
  const base = data.seo.siteUrl.replace(/\/+$/, '');

  return {
    metadataBase: new URL(base),
    title: {
      default: seo.title,
      template: `%s`,
    },
    description: seo.description,
    keywords: seo.keywords,
    applicationName: data.business.brandName,
    authors: [{ name: data.business.brandName, url: base }],
    creator: data.business.brandName,
    publisher: data.business.brandName,
    category: 'event venue',
    referrer: 'strict-origin-when-cross-origin',
    formatDetection: { telephone: false, email: false, address: false },
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? {
          verification: {
            google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
          },
        }
      : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const data = await getSiteData();
  const language = await readRequestLanguage();

  return (
    <html
      lang={LANGUAGE_CODES[language]}
      className={`${cormorant.variable} ${manrope.variable} ${jetbrains.variable} ${devanagariSans.variable} ${devanagariSerif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
