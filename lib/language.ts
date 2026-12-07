export type Language = 'en' | 'hi';

export const LANGUAGE_COOKIE = 'dp_language';
export const LANGUAGE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Request header the proxy sets on every public navigation to declare which
 * language the URL asked for. Rendering follows the URL, so a stale preference
 * cookie can never flip an English address to Hindi or the reverse.
 */
export const LANGUAGE_HEADER = 'x-dp-language';

/**
 * Hindi pages live under this prefix (e.g. /hi/about) so that search engines
 * can crawl and index them. English stays on the unprefixed URL, which keeps
 * every existing link and the default experience unchanged.
 */
export const LANGUAGE_PATH_PREFIX = '/hi';

export const LANGUAGES: readonly Language[] = ['en', 'hi'];

/** BCP-47 codes used for <html lang>, Open Graph and hreflang. */
export const LANGUAGE_CODES: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
};

/** Open Graph locale values (underscore separated). */
export const LANGUAGE_OG_LOCALES: Record<Language, string> = {
  en: 'en_IN',
  hi: 'hi_IN',
};

export function normalizeLanguage(value?: string | null): Language {
  return value === 'hi' ? 'hi' : 'en';
}

export function readLanguageCookie(): Language {
  if (typeof document === 'undefined') return 'en';
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${LANGUAGE_COOKIE}=([^;]*)`),
  );
  return normalizeLanguage(match?.[1] ?? null);
}

export function languageLabel(language: Language): string {
  return language === 'hi' ? 'हिन्दी' : 'English';
}

/**
 * Split a public pathname into its language-neutral route plus the language
 * explicitly requested by the URL prefix. `language` is null for English
 * routes, which are intentionally NOT prefixed.
 */
export function splitLanguagePath(pathname: string): {
  pathname: string;
  language: Language | null;
} {
  const clean = pathname || '/';
  if (clean === LANGUAGE_PATH_PREFIX) return { pathname: '/', language: 'hi' };
  if (clean.startsWith(`${LANGUAGE_PATH_PREFIX}/`)) {
    return {
      pathname: clean.slice(LANGUAGE_PATH_PREFIX.length) || '/',
      language: 'hi',
    };
  }
  return { pathname: clean, language: null };
}

/** `/hi/about` -> `/about`; `/about` -> `/about`. */
export function stripLanguagePath(pathname: string): string {
  return splitLanguagePath(pathname).pathname;
}

/** Language-neutral route -> public URL for that language. */
export function localizedPath(language: Language, pathname: string): string {
  const route = stripLanguagePath(pathname) || '/';
  const withSlash = route.startsWith('/') ? route : `/${route}`;
  if (language !== 'hi') return withSlash;
  return withSlash === '/' ? LANGUAGE_PATH_PREFIX : `${LANGUAGE_PATH_PREFIX}${withSlash}`;
}

// Routes that must never receive a language prefix: the CMS, JSON APIs and
// framework/media endpoints are not part of the public content graph.
const UNLOCALIZED_PREFIXES = ['/admin', '/api', '/_next', '/media'];

/** Absolute hreflang map for a route; every language references all others. */
export function languageAlternates(
  baseUrl: string,
  pathname: string,
): Record<string, string> {
  const route = stripLanguagePath(pathname) || '/';
  const base = baseUrl.replace(/\/+$/, '');
  // The site root is published without a trailing slash (Next normalizes it),
  // so its alternates use the same form as the canonical URL.
  const english = route === '/' ? base : `${base}${route}`;
  return {
    'en-IN': english,
    'hi-IN': `${base}${localizedPath('hi', route)}`,
    'x-default': english,
  };
}

/**
 * Localize an in-app link for the given language. External URLs, anchors,
 * `mailto:`/`tel:` links, CMS screens and already-prefixed paths pass through.
 */
export function localizeHref(language: Language, href: string): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href;

  const splitAt = href.search(/[?#]/);
  const path = splitAt === -1 ? href : href.slice(0, splitAt);
  const suffix = splitAt === -1 ? '' : href.slice(splitAt);

  if (
    UNLOCALIZED_PREFIXES.some(
      (prefix) => path === prefix || path.startsWith(`${prefix}/`),
    )
  ) {
    return href;
  }

  return `${localizedPath(language, path)}${suffix}`;
}
