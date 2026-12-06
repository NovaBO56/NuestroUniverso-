import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/** Destellos y algunos corazones que suben flotando por el panel. */
export default function FloatingSparks({ color, reduced }) {
  const items = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: Math.random() * 100,
        size: 9 + Math.random() * 9,
        dur: 6 + Math.random() * 6,
        delay: Math.random() * 5,
        ch: i % 6 === 0 ? '♡' : i % 2 === 0 ? '✦' : '•'
      })),
    []
  );
  if (reduced) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
      {items.map((it, i) => (
        <motion.span
          key={i}
          className="absolute bottom-0"
          style={{ left: `${it.left}%`, fontSize: it.size, color }}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: -420, opacity: [0, 0.75, 0] }}
          transition={{ duration: it.dur, delay: it.delay, repeat: Infinity, ease: 'easeOut' }}
        >
          {it.ch}
        </motion.span>
      ))}
    </div>
  );
}
