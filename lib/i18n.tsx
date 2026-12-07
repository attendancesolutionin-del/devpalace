'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  LANGUAGE_CODES,
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE,
  localizeHref,
  normalizeLanguage,
  stripLanguagePath,
  type Language,
} from './language';

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLanguage,
  children,
}: {
  initialLanguage: Language;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  useEffect(() => {
    setLanguageState(normalizeLanguage(initialLanguage));
  }, [initialLanguage]);

  useEffect(() => {
    document.documentElement.lang = LANGUAGE_CODES[language];
  }, [language]);

  const setLanguage = useCallback(
    (nextLanguage: Language) => {
      const next = normalizeLanguage(nextLanguage);
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      const basePath = stripLanguagePath(pathname ?? '/');
      const target = localizeHref(next, `${basePath}${search}${hash}`);

      if (typeof document !== 'undefined') {
        document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=${LANGUAGE_COOKIE_MAX_AGE}; samesite=lax`;
        document.documentElement.lang = LANGUAGE_CODES[next];
      }

      if (typeof window !== 'undefined') {
        // A full navigation guarantees zero stale App Router cache, no
        // push+refresh race, and an immediate update of <html lang>, <title>,
        // canonical, hreflang, and JSON-LD for the selected language.
        window.location.assign(target);
        return;
      }

      setLanguageState(next);
    },
    [pathname],
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return context;
}

/**
 * Non-throwing variant for shared components (for example AppLink) that are
 * also rendered inside the admin workspace, which has no public language.
 */
export function useOptionalLanguage(): LanguageContextValue | null {
  return useContext(LanguageContext);
}
