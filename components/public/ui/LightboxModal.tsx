'use client'

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { DP_EASE } from './MotionPrimitives';
import { useLanguage } from '../../../lib/i18n';
import { resolveMediaAlt, resolveMediaCaption, resolveMediaCategory } from '../../../lib/media-hi';
import type { MediaItem } from '../../../lib/shared/schemas';
import { mediaSrc } from '../../../lib/shared/media';

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: {
  items: MediaItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [activeIndex, items.length, onClose, onChangeIndex]);

  const item = activeIndex !== null ? items[activeIndex] : undefined;

  return (
    <AnimatePresence>
      {activeIndex !== null && item ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={resolveMediaAlt(item, language)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: DP_EASE }}
          className="fixed inset-0 z-50 bg-[#1B181A]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: DP_EASE }}
            className="relative max-w-5xl w-full bg-[var(--dp-white)] rounded-[18px] overflow-hidden shadow-[var(--dp-shadow-lg)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--dp-border)] bg-[var(--dp-cream)]">
              <div className="min-w-0 text-[12px] sm:text-[13px] text-[var(--dp-text-muted)] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="capitalize font-medium text-[var(--dp-text)]">
                  {resolveMediaCategory(item, language)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activeIndex + 1} / {items.length}
                </span>
                {item.isSamplePreview ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{isHindi ? 'उदाहरण वेन्यू तस्वीर' : 'Illustrative venue preview'}</span>
                  </>
                ) : null}
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                aria-label={isHindi ? 'फ़ोटो व्यूअर बंद करें' : 'Close photo viewer'}
                onClick={onClose}
                className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-[var(--dp-border)] text-[var(--dp-text)] hover:bg-[var(--dp-surface-soft)] cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-[#171416] flex items-center justify-center max-h-[70vh] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img
                  key={item.id}
                  src={mediaSrc(item)}
                  alt={resolveMediaAlt(item, language)}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0.25, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.2, ease: DP_EASE }}
                  className="max-h-[70vh] w-auto object-contain"
                />
              </AnimatePresence>
              {items.length > 1 ? (
                <>
                  <button
                    type="button"
                    aria-label={isHindi ? 'पिछली तस्वीर' : 'Previous photograph'}
                    onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[var(--dp-text)] flex items-center justify-center shadow-md hover:bg-white cursor-pointer transition-transform hover:scale-105"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={isHindi ? 'अगली तस्वीर' : 'Next photograph'}
                    onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[var(--dp-text)] flex items-center justify-center shadow-md hover:bg-white cursor-pointer transition-transform hover:scale-105"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              ) : null}
            </div>

            <div className="px-6 py-4 bg-[var(--dp-white)]">
              <p className="text-[14px] text-[var(--dp-text)] font-medium">
                {resolveMediaCaption(item, language)}
              </p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
