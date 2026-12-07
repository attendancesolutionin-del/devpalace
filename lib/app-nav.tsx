'use client';

import React from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter as useNextRouter, useSearchParams } from 'next/navigation';
import { localizeHref, splitLanguagePath } from './language';
import { useOptionalLanguage } from './i18n';

export function AppLink({
  to,
  children,
  className = '',
  onClick,
  ...rest
}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
}) {
  // Admin screens render outside the public LanguageProvider, so the language
  // is optional and falls back to the unlocalized href.
  const context = useOptionalLanguage();
  const href = context ? localizeHref(context.language, to) : to;

  return (
    <NextLink
      href={href}
      className={className}
      onClick={onClick}
      scroll={rest.target === '_blank' ? undefined : undefined}
      {...rest}
    >
      {children}
    </NextLink>
  );
}

/**
 * Slim compatibility shim over Next.js navigation so the migrated components
 * keep the same `useRouter()` surface as the previous custom history router:
 * `{ pathname, search, navigate }`.
 *
 * Hindi pages are served from `/hi/...`; the prefix is stripped here so route
 * comparisons and active-link state keep working unchanged.
 */
export function useRouter() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const nextRouter = useNextRouter();
  const { pathname: route, language } = splitLanguagePath(pathname ?? '/');

  return {
    pathname: route,
    language,
    search: searchParams?.toString() ?? '',
    navigate: (to: string, options?: { replace?: boolean }) => {
      const href = language ? localizeHref(language, to) : to;
      if (options?.replace) nextRouter.replace(href);
      else nextRouter.push(href);
    },
  };
}
