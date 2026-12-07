'use client'

import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';
import type { EventThemeKey } from '../../../lib/shared/schemas';

export const DP_EASE = [0.22, 1, 0.36, 1] as const;

export function ScrollSectionReveal({
  children,
  delay = 0,
  y = 22,
  className = '',
  ...rest
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
} & Omit<HTMLMotionProps<'div'>, 'children' | 'initial' | 'whileInView' | 'viewport'>) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.56,
        delay,
        ease: DP_EASE,
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export const EditorialReveal = ScrollSectionReveal;

export function StaggerGrid({
  children,
  staggerDelay = 0.085,
  className = '',
}: {
  children: React.ReactNode;
  staggerDelay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const StaggerGroup = StaggerGrid;

export function StaggerCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.54, ease: DP_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const StaggerItem = StaggerCard;

export function ScrollTimelineTrack({
  className = '',
  delay = 0.12,
}: {
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? false : { scaleX: 0, opacity: 0.3 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.72, delay, ease: DP_EASE }}
      style={{ transformOrigin: 'left center' }}
      className={className}
      aria-hidden="true"
    />
  );
}

export function EditorialParallaxFrame({
  children,
  className = '',
  offset = 18,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [-offset, offset]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y, scale: prefersReduced ? 1 : 1.07 }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function HairlineRuleDraw({
  className = '',
  delay = 0.1,
}: {
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? false : { scaleX: 0, opacity: 0.4 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.55, delay, ease: DP_EASE }}
      style={{ transformOrigin: 'left center' }}
      className={className}
    />
  );
}

/**
 * Custom ceremonial SVG artwork crafted for each Indian celebration mood:
 * - haldi: Genda Phool Garland & Brass Urli
 * - mehndi: Henna Lotus Mandala & Jasmine Vine
 * - sangeet: Jhoomar Lantern Spotlight
 * - wedding/engagement/reception: Antique Gold Mandap Pavilion
 */
export function CeremonyMotif({
  themeKey,
  className = 'w-12 h-12',
}: {
  themeKey: EventThemeKey;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const drawTransition = { duration: 0.85, ease: DP_EASE };
  const initialProps = prefersReduced ? false : { pathLength: 0, opacity: 0.2 };
  const animateProps = { pathLength: 1, opacity: 1 };

  if (themeKey === 'haldi') {
    // Genda Phool Garland & Brass Urli Artwork
    return (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
        {/* Top draped Genda Phool Toran garland */}
        <motion.path
          d="M12 18C26 36 44 36 60 20C76 36 94 36 108 18"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={initialProps}
          animate={animateProps}
          transition={drawTransition}
        />
        {/* Marigold tassels & hanging floral drops */}
        <motion.path
          d="M22 28V44M36 33V48M60 20V38M84 33V48M98 28V44"
          stroke="var(--event-accent, currentColor)"
          strokeWidth="1.4"
          strokeLinecap="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.08 }}
        />
        {[
          { cx: 22, cy: 48, r: 4.5 },
          { cx: 36, cy: 52, r: 5 },
          { cx: 60, cy: 42, r: 5.5 },
          { cx: 84, cy: 52, r: 5 },
          { cx: 98, cy: 48, r: 4.5 },
        ].map((fl, idx) => (
          <g key={idx}>
            <circle
              cx={fl.cx}
              cy={fl.cy}
              r={fl.r}
              fill="var(--event-accent, #F4B52B)"
              fillOpacity="0.28"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <circle cx={fl.cx} cy={fl.cy} r="1.6" fill="currentColor" />
          </g>
        ))}

        {/* Floating petals in urli */}
        <path
          d="M42 66C46 61 52 61 56 66C52 68 46 68 42 66ZM64 66C68 61 74 61 78 66C74 68 68 68 64 66Z"
          fill="var(--event-accent, #F4B52B)"
          fillOpacity="0.35"
          stroke="currentColor"
          strokeWidth="1.2"
        />

        {/* Hammered Brass Urli Bowl */}
        <motion.path
          d="M24 70H96M28 70C28 92 42 100 60 100C78 100 92 92 92 70"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.12 }}
        />
        <motion.path
          d="M21 70C21 67 24 65 28 65H92C96 65 99 67 99 70"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.16 }}
        />
        <motion.path
          d="M37 82C46 86 74 86 83 82M45 100L41 108H79L75 100"
          stroke="var(--event-detail, currentColor)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.2 }}
        />
      </svg>
    );
  }

  if (themeKey === 'mehndi') {
    // Henna Lotus Mandala & Jasmine Vine Artwork
    return (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
        {/* Outer henna filigree ring */}
        <motion.circle
          cx="60"
          cy="60"
          r="42"
          stroke="var(--event-detail, currentColor)"
          strokeWidth="1.3"
          strokeDasharray="2.5 4.5"
          initial={initialProps}
          animate={animateProps}
          transition={drawTransition}
        />
        {/* Jasmine botanical vines left & right */}
        <motion.path
          d="M18 86C14 66 20 44 36 28M102 86C106 66 100 44 84 28"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.08 }}
        />
        {/* Jasmine blooms along vines */}
        {[
          { cx: 22, cy: 52 },
          { cx: 30, cy: 34 },
          { cx: 98, cy: 52 },
          { cx: 90, cy: 34 },
        ].map((j, idx) => (
          <g key={idx}>
            <circle
              cx={j.cx}
              cy={j.cy}
              r="4.2"
              fill="var(--event-surface, #DDF0E1)"
              stroke="var(--event-detail, currentColor)"
              strokeWidth="1.25"
            />
            <circle cx={j.cx} cy={j.cy} r="1.4" fill="currentColor" />
          </g>
        ))}

        {/* Layered Henna Lotus Mandala */}
        <motion.path
          d="M60 22C68 34 68 46 60 60C52 46 52 34 60 22ZM60 98C68 86 68 74 60 60C52 74 52 86 60 98ZM22 60C34 52 46 52 60 60C46 68 34 68 22 60ZM98 60C86 52 74 52 60 60C74 68 86 68 98 60Z"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.1 }}
        />
        <motion.path
          d="M34 34C46 39 53 47 60 60C47 53 39 46 34 34ZM86 86C74 81 67 73 60 60C73 67 81 74 86 86ZM86 34C81 46 73 53 60 60C67 47 74 39 86 34ZM34 86C39 74 47 67 60 60C53 73 46 81 34 86Z"
          stroke="var(--event-detail, currentColor)"
          strokeWidth="1.35"
          strokeLinejoin="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.16 }}
        />
        <circle
          cx="60"
          cy="60"
          r="9"
          fill="var(--event-detail, #C49A45)"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="60" cy="60" r="3" fill="currentColor" />
      </svg>
    );
  }

  if (themeKey === 'sangeet') {
    // Jhoomar Lantern Spotlight Artwork
    return (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
        {/* Diagonal stage spotlight beams */}
        <motion.path
          d="M18 10L48 108M102 10L72 108"
          stroke="var(--event-detail, currentColor)"
          strokeWidth="1.1"
          strokeOpacity="0.45"
          strokeDasharray="3 4"
          initial={initialProps}
          animate={animateProps}
          transition={drawTransition}
        />
        <polygon
          points="60,26 24,108 96,108"
          fill="var(--event-accent, #E8C98C)"
          fillOpacity="0.1"
        />
        {/* Suspension chain & scalloped top canopy */}
        <motion.path
          d="M60 8V24M44 36C44 27 52 24 60 24C68 24 76 27 76 36"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.06 }}
        />
        {/* Main Jhoomar Lantern frame */}
        <motion.path
          d="M38 42H82L76 74C71 80 66 84 60 84C54 84 49 80 44 74L38 42Z"
          fill="var(--event-accent, #E8C98C)"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.1 }}
        />
        {/* Inner filigree ribs */}
        <motion.path
          d="M50 42L53 79M60 42V84M70 42L67 79M40 58H80"
          stroke="var(--event-detail, currentColor)"
          strokeWidth="1.2"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.15 }}
        />
        {/* Warm candle/flame core inside lantern */}
        <circle cx="60" cy="58" r="5" fill="var(--event-accent, #F3D69B)" fillOpacity="0.85" />
        {/* Hanging pearl tassels below jhoomar */}
        <motion.path
          d="M44 74V90M52 81V97M60 84V105M68 81V97M76 74V90"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.2 }}
        />
        {[
          { cx: 44, cy: 92 },
          { cx: 52, cy: 99 },
          { cx: 60, cy: 108 },
          { cx: 68, cy: 99 },
          { cx: 76, cy: 92 },
        ].map((t, i) => (
          <circle key={i} cx={t.cx} cy={t.cy} r="2.1" fill="currentColor" />
        ))}
      </svg>
    );
  }

  if (themeKey === 'wedding' || themeKey === 'reception' || themeKey === 'engagement') {
    // Antique Gold Mandap Pavilion Artwork
    return (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
        {/* Kalash spire & Shikhar canopy */}
        <motion.path
          d="M60 10V18M55 18H65M24 34C36 28 48 18 60 18C72 18 84 28 96 34"
          stroke="var(--event-detail, currentColor)"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={initialProps}
          animate={animateProps}
          transition={drawTransition}
        />
        {/* Horizontal canopy cornice & scalloped garlands */}
        <motion.path
          d="M18 36H102M26 36C36 46 48 46 60 38C72 46 84 46 94 36"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.08 }}
        />
        {/* Four carved mandap pillars & inner cusped arch */}
        <motion.path
          d="M24 36V102M34 38V102M86 38V102M96 36V102M34 62C38 50 48 44 60 44C72 44 82 50 86 62"
          stroke="var(--event-detail, currentColor)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.14 }}
        />
        {/* Sacred Havan / Kalash center glow */}
        <motion.path
          d="M60 68C64 73 64 79 60 82C56 79 56 73 60 68ZM49 88H71L67 98H53L49 88Z"
          fill="var(--event-accent, currentColor)"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.18 }}
        />
        {/* Plinth step base */}
        <motion.path
          d="M14 102H106M10 108H110"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          initial={initialProps}
          animate={animateProps}
          transition={{ ...drawTransition, delay: 0.22 }}
        />
      </svg>
    );
  }

  // Celebration Starburst / Pavilion Crest for Birthday, Anniversary, Formal
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <motion.rect
        x="26"
        y="26"
        width="68"
        height="68"
        rx="8"
        transform="rotate(45 60 60)"
        stroke="var(--event-detail, currentColor)"
        strokeWidth="1.55"
        initial={initialProps}
        animate={animateProps}
        transition={drawTransition}
      />
      <motion.rect
        x="30"
        y="30"
        width="60"
        height="60"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.55"
        initial={initialProps}
        animate={animateProps}
        transition={{ ...drawTransition, delay: 0.1 }}
      />
      <circle cx="60" cy="60" r="10" stroke="var(--event-detail, currentColor)" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="3" fill="currentColor" />
    </svg>
  );
}

export function VenueMarqueeRibbon({ items }: { items: string[] }) {
  const track = [...items, ...items];
  return (
    <div
      className="relative overflow-hidden border-y border-[var(--event-border)] bg-[var(--dp-white)]/85 backdrop-blur-xs py-3.5 select-none"
      aria-hidden="true"
    >
      <div className="dp-marquee-track flex w-max items-center gap-8">
        {track.map((text, idx) => (
          <div key={`${text}-${idx}`} className="flex items-center gap-8 shrink-0">
            <span className="font-display italic text-[17px] tracking-[0.04em] text-[var(--dp-text-secondary)]">
              {text}
            </span>
            <span className="text-[11px] text-[var(--event-detail)]">◆</span>
          </div>
        ))}
      </div>
    </div>
  );
}
