import { NextResponse, type NextRequest } from 'next/server';
import {
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE,
  LANGUAGE_HEADER,
  splitLanguagePath,
  type Language,
} from './lib/language';

function persistLanguage(response: NextResponse, language: Language) {
  response.cookies.set({
    name: LANGUAGE_COOKIE,
    value: language,
    path: '/',
    maxAge: LANGUAGE_COOKIE_MAX_AGE,
    sameSite: 'lax',
  });
  return response;
}

/**
 * Language routing.
 *
 * English stays on the unprefixed URL (the default), Hindi lives under
 * `/hi` and is internally rewritten to the same page so both languages share
 * one component tree. Because the rendered language is always reflected in the
 * URL, search engines can crawl and index the Hindi pages, and every page can
 * publish reciprocal hreflang alternates.
 *
 * The site is not live yet, so nothing here redirects: requests are only
 * rewritten. Redirect rules can come back at launch if legacy URLs move.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Server actions and other non-GET traffic must pass through untouched.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return NextResponse.next();
  }

  const route = splitLanguagePath(pathname);

  // `/hi/...`: render the same route with Hindi forced for this request.
  if (route.language === 'hi') {
    const target = request.nextUrl.clone();
    target.pathname = route.pathname;
    request.cookies.set(LANGUAGE_COOKIE, 'hi');
    const hindiHeaders = new Headers(request.headers);
    hindiHeaders.set(LANGUAGE_HEADER, 'hi');
    return persistLanguage(
      NextResponse.rewrite(target, {
        request: { headers: hindiHeaders },
      }),
      'hi',
    );
  }

  // English is the unprefixed default. Stamping it explicitly keeps a visitor's
  // Hindi cookie from changing the language of an English address.
  const englishHeaders = new Headers(request.headers);
  englishHeaders.set(LANGUAGE_HEADER, 'en');
  return NextResponse.next({ request: { headers: englishHeaders } });
}

export const config = {
  // Public pages only: CMS, APIs, media and static assets are excluded.
  matcher: [
    '/((?!_next/|api/|admin|media/|images/|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms(?:-full)?\\.txt|manifest\\.webmanifest|.*\\.[a-zA-Z0-9]+$).*)',
  ],
};
