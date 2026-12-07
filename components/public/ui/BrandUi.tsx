'use client'

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ChevronRight, ImageOff } from 'lucide-react';
import { AppLink } from '../../../lib/app-nav';
import { DP_EASE, HairlineRuleDraw } from './MotionPrimitives';
import type { MediaItem } from '../../../lib/shared/schemas';
import { mediaSrc } from '../../../lib/shared/media';
import { getVenueDirectionsUrl } from '../../../lib/venue-links';
import { useLanguage } from '../../../lib/i18n';
import { resolveMediaAlt } from '../../../lib/media-hi';

export { getVenueDirectionsUrl };

export function PrimaryButton({
  children,
  to,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  to?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
}) {
  const base =
    'group inline-flex items-center justify-center gap-2 min-h-[48px] max-w-full px-5 sm:px-7 py-3 rounded-full text-center text-[14.5px] sm:text-[15px] font-semibold tracking-[-0.01em] whitespace-normal transition-all duration-150 dp-btn-ceremony hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer';

  if (to) {
    return (
      <AppLink to={to} className={`${base} ${className}`}>
        {children}
      </AppLink>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${className}`}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  to,
  onClick,
  type = 'button',
  className = '',
}: {
  children: React.ReactNode;
  to?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}) {
  const base =
    'group inline-flex items-center justify-center gap-2 min-h-[48px] max-w-full px-5 sm:px-7 py-3 rounded-full text-center text-[14.5px] sm:text-[15px] font-semibold tracking-[-0.01em] whitespace-normal transition-all duration-150 bg-[var(--event-secondary-btn-bg)] backdrop-blur-xs text-[var(--event-secondary-btn-text)] border border-[var(--event-border)] hover:border-[var(--event-accent)] hover:bg-[var(--event-surface)]/80 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer';

  if (to) {
    return (
      <AppLink to={to} className={`${base} ${className}`}>
        {children}
      </AppLink>
    );
  }
  return (
    <button type={type} onClick={onClick} className={`${base} ${className}`}>
      {children}
    </button>
  );
}

export function HeroSecondaryButton({
  children,
  to,
  href,
  onClick,
  className = '',
}: {
  children: React.ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
}) {
  const base =
    'group inline-flex items-center justify-center gap-2 min-h-[48px] max-w-full px-5 sm:px-7 py-3 rounded-full text-center text-[14.5px] sm:text-[15px] font-semibold tracking-[-0.01em] whitespace-normal transition-all duration-150 text-[#FFFDF9] bg-black/28 backdrop-blur-sm border border-[#E8C98C]/65 hover:bg-black/45 hover:border-[#E8C98C] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer';

  if (href) {
    return (
      <a href={href} onClick={onClick} className={`${base} ${className}`}>
        {children}
      </a>
    );
  }
  return (
    <AppLink to={to || '/banquet-spaces'} className={`${base} ${className}`}>
      {children}
    </AppLink>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  accentColor,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  accentColor?: string;
}) {
  const alignment = align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl';
  return (
    <div className={alignment}>
      {eyebrow ? (
        <p
          className="text-[12px] font-semibold uppercase tracking-[0.14em] mb-3"
          style={{ color: accentColor || 'var(--event-accent-text)' }}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-display text-[clamp(1.7rem,3.2vw,3.05rem)] font-semibold leading-[1.12] tracking-[-0.015em] text-[var(--event-text)]">
        {title}
      </h2>
      {description ? (
        <p
          data-speakable
          className="mt-4 text-[16px] leading-[1.7] text-[var(--event-text-secondary)]"
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function Breadcrumbs({
  items,
  tone = 'default',
  align = 'left',
}: {
  items: Array<{ label: string; to?: string }>;
  tone?: 'default' | 'light';
  align?: 'left' | 'center';
}) {
  const isLight = tone === 'light';
  return (
    <nav aria-label="Breadcrumb" className={align === 'center' ? 'mb-5 flex justify-center' : 'mb-6'}>
      <ol
        className={`flex flex-wrap items-center gap-1.5 text-[13px] ${
          align === 'center' ? 'justify-center' : ''
        } ${isLight ? 'text-[#E3D3C9]' : 'text-[var(--event-text-muted)]'}`}
      >
        {items.map((item, idx) => (
          <li key={item.label} className="inline-flex items-center gap-1.5">
            {idx > 0 ? (
              <ChevronRight
                className={`w-3.5 h-3.5 ${isLight ? 'text-[#E8C98C]/75' : 'opacity-60'}`}
                aria-hidden="true"
              />
            ) : null}
            {item.to ? (
              <AppLink
                to={item.to}
                className={`transition-colors underline-offset-4 hover:underline ${
                  isLight ? 'hover:text-[#F3D799]' : 'hover:text-[var(--event-accent-text)]'
                }`}
              >
                {item.label}
              </AppLink>
            ) : (
              <span className={isLight ? 'text-[#FFFDF9] font-medium' : 'text-[var(--event-text)] font-medium'}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function BrandImage({
  media,
  fallbackLabel,
  className = '',
  priority = false,
  showSampleTag = false,
}: {
  media?: MediaItem;
  fallbackLabel?: string;
  className?: string;
  priority?: boolean;
  showSampleTag?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  if (!media || failed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[var(--event-surface-alt)] text-[var(--event-text-muted)] ${className}`}
      >
        <ImageOff className="w-7 h-7 mb-2 opacity-60" aria-hidden="true" />
        <p className="text-sm font-medium text-[var(--event-text-secondary)]">
          {fallbackLabel || (isHindi ? 'देव पैलेस वेन्यू की तस्वीर' : 'Dev Palace Venue Photograph')}
        </p>
        <p className="text-xs mt-1 text-[var(--event-text-muted)]">
          {isHindi ? 'मालिक का फ़ोटो CMS में अपलोड होना बाकी है' : 'Owner photograph pending upload in CMS'}
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[var(--event-surface-alt)]">
      <Image
        src={mediaSrc(media)}
        alt={resolveMediaAlt(media, language)}
        width={media.width}
        height={media.height}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 45vw"
        quality={88}
        priority={priority}
        onError={() => setFailed(true)}
        style={{
          objectPosition: `${media.focalPointX}% ${media.focalPointY}%`,
        }}
        className={`w-full h-full object-cover ${className}`}
      />
      {showSampleTag && media.isSamplePreview ? (
        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-[6px] bg-[#160A18]/80 text-white text-[11px] font-medium tracking-wide">
          {isHindi ? 'उदाहरण तस्वीर' : 'Illustrative preview'}
        </span>
      ) : null}
    </div>
  );
}

export function PhotoHero({
  media,
  fallbackLabel,
  breadcrumbs,
  eyebrow,
  title,
  description,
  topSlot,
  metaSlot,
  children,
  maxWidthClass = 'max-w-3xl',
}: {
  media?: MediaItem;
  fallbackLabel?: string;
  breadcrumbs?: Array<{ label: string; to?: string }>;
  eyebrow?: string;
  title: string;
  description?: string;
  topSlot?: React.ReactNode;
  metaSlot?: React.ReactNode;
  children?: React.ReactNode;
  maxWidthClass?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-[var(--dp-espresso-deep)] text-white border-b border-[var(--dp-gold)]/25">
      {/* Full-bleed background photography */}
      <motion.div
        initial={{ scale: 1.04, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: DP_EASE }}
        className="absolute inset-0 -z-20"
        aria-hidden="true"
      >
        <BrandImage
          media={media}
          fallbackLabel={fallbackLabel || title}
          priority
          className="w-full h-full object-cover scale-[1.02] brightness-[0.92]"
        />
      </motion.div>

      {/* Light top-and-bottom atmospheric wash keeping the photo vivid */}
      <div className="absolute inset-0 -z-10 dp-hero-photo-scrim" aria-hidden="true" />

      <div className="dp-container dp-hero-bleed">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: DP_EASE }}
          className={`relative isolate px-4 py-6 sm:px-10 sm:py-9 mx-auto text-center dp-hero-text-shadow ${maxWidthClass}`}
        >
          {/* Seamless edge-free blur mist behind centered text (no box, no border) */}
          <div
            className="pointer-events-none absolute -inset-x-6 -inset-y-4 sm:-inset-x-10 sm:-inset-y-6 -z-10 dp-hero-soft-veil"
            aria-hidden="true"
          />

          {breadcrumbs ? <Breadcrumbs items={breadcrumbs} tone="light" align="center" /> : null}

          {topSlot ? <div className="mb-5 flex flex-col items-center">{topSlot}</div> : null}

          {eyebrow ? (
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#F5DC9F] mb-3 dp-hero-3d-subtitle">
              {eyebrow}
            </p>
          ) : null}

          <HairlineRuleDraw className="mx-auto h-px w-16 bg-[#E8C98C]/90 mb-5" delay={0.12} />

          <h1 className="font-display text-[clamp(2rem,4.3vw,3.95rem)] font-semibold leading-[1.1] tracking-[-0.018em] text-[#FFFDF9] dp-hero-3d-title">
            {title}
          </h1>

          {metaSlot ? <div className="mt-4 flex justify-center dp-hero-3d-subtitle">{metaSlot}</div> : null}

          {description ? (
            <p
              data-speakable
              className="mt-4 text-[15px] sm:text-[17px] leading-[1.7] text-[#FFF9F4] max-w-[58ch] mx-auto dp-hero-3d-subtitle"
            >
              {description}
            </p>
          ) : null}

          {children ? <div className="mt-7 flex flex-col items-center [text-shadow:none]">{children}</div> : null}
        </motion.div>
      </div>
    </section>
  );
}
