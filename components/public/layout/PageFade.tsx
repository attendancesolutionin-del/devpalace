'use client';

import React from 'react';
import { motion } from 'motion/react';
import { DP_EASE } from '../ui/MotionPrimitives';

export function PageFade({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0.4, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: DP_EASE }}
    >
      {children}
    </motion.div>
  );
}
