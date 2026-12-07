'use client';

import React from 'react';
import { ChevronDown, Languages } from 'lucide-react';
import { useLanguage } from '../../../lib/i18n';
import { getSiteCopy } from '../../../lib/site-copy';
import {
  LANGUAGES,
  languageLabel,
  type Language,
} from '../../../lib/language';

export function LanguageSwitcher({
  tone = 'default',
}: {
  tone?: 'default' | 'light';
}) {
  const { language, setLanguage } = useLanguage();
  const copy = getSiteCopy(language);
  const isLight = tone === 'light';

  return (
    <div
      className="relative inline-flex items-center gap-1 rounded-full border px-2 sm:gap-1.5 sm:px-2.5 transition-colors"
      style={{
        borderColor: isLight ? 'rgba(232, 201, 140, 0.38)' : 'var(--event-header-border)',
        backgroundColor: isLight ? 'rgba(26, 10, 16, 0.38)' : 'var(--event-header-glass)',
        color: isLight ? '#FFFDF9' : 'var(--event-header-text)',
      }}
    >
      <Languages className="hidden sm:block w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
      <label htmlFor="site-language" className="sr-only">
        {copy.common.language}
      </label>
      <select
        id="site-language"
        value={language}
        onChange={(event) => setLanguage(event.target.value as Language)}
        className="appearance-none bg-transparent py-1.5 pr-4 sm:pr-5 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.01em] cursor-pointer focus:outline-none"
        style={{ color: 'inherit' }}
        aria-label={copy.common.language}
        title={copy.common.language}
      >
        {LANGUAGES.map((option) => (
          <option key={option} value={option} className="bg-[#FFFDF9] text-[#252326]">
            {languageLabel(option)}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 w-3 h-3 opacity-70" aria-hidden="true" />
    </div>
  );
}
