import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import FloatingSparks from './FloatingSparks.jsx';
import TypewriterText from './TypewriterText.jsx';
import { createRomanticArtDataURI } from '../lib/romanticArt.js';

const fallbackArt = (g) =>
  createRomanticArtDataURI({
    bg1: g.secondaryColor,
    bg2: g.primaryColor,
    accent: g.primaryColor,
    glow: g.atmosphereColor,
    title: (g.name.split('·').pop() || g.name).trim(),
    motif: 'stars'
  });

/** Panel del recuerdo: tarjeta inferior en móvil, lateral derecho en escritorio. */
export default function MemoryPanel({ galaxy, isMobile, reducedMotion, onClose }) {
  const [typed, setTyped] = useState(false);
  const [src, setSrc] = useState(galaxy.imageUrl);

  useEffect(() => {
    setSrc(galaxy.imageUrl);
  }, [galaxy.imageUrl]);

  return (
    <motion.aside
      initial={{ opacity: 0, y: isMobile ? 60 : 0, x: isMobile ? 0 : 50 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, y: isMobile ? 60 : 0, x: isMobile ? 0 : 50 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="absolute left-3 right-3 z-30 flex max-h-[54dvh] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#090718]/80 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:left-auto sm:right-8 sm:top-1/2 sm:max-h-[86dvh] sm:w-[440px] sm:-translate-y-1/2 sm:p-6"
      style={isMobile ? { bottom: 'calc(5.25rem + env(safe-area-inset-bottom))' } : undefined}
    >
      <FloatingSparks color={galaxy.atmosphereColor} reduced={reducedMotion} />
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-30 blur-3xl"
        style={{ backgroundColor: galaxy.atmosphereColor }}
      />

      {/* Encabezado: entra deslizándose */}
      <motion.div
        className="relative mb-3 flex shrink-0 items-start justify-between gap-3"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.7 }}
      >
        <div>
          <span
            className="mb-1.5 inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.25em]"
            style={{ color: galaxy.atmosphereColor }}
          >
            {galaxy.date}
          </span>
          <h2 className="text-lg font-normal leading-snug tracking-wide text-white sm:text-2xl" style={{ fontFamily: 'Georgia, serif' }}>
            {isMobile ? (galaxy.name.split('·').pop() || galaxy.name).trim() : galaxy.name}
          </h2>
          <p className="text-xs text-purple-200/75">{isMobile && galaxy.name.includes('·') ? `${galaxy.name.split('·')[0].trim()} — ` : ''}{galaxy.subtitle}</p>
        </div>
        <button
          onClick={onClose}
          aria-label="Cerrar recuerdo"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>
      </motion.div>

      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {/* Fotografía: aparece desde el desenfoque, flota y recibe un brillo que la cruza */}
      <motion.div
        className="relative mb-4"
        initial={{ opacity: 0, scale: 0.86, filter: 'blur(14px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ delay: 0.4, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          animate={reducedMotion ? {} : { y: [0, -5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative overflow-hidden rounded-2xl border border-white/20 bg-black/40"
          style={{ boxShadow: `0 0 42px ${galaxy.atmosphereColor}55` }}
        >
          <img
            src={src}
            alt={galaxy.name}
            onError={() => setSrc(fallbackArt(galaxy))}
            className="mx-auto block max-h-[17dvh] w-full object-contain sm:max-h-72"
          />
          {!reducedMotion && (
            <motion.div
              className="pointer-events-none absolute inset-0"
              style={{ background: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.22) 50%, transparent 65%)' }}
              initial={{ x: '-120%' }}
              animate={{ x: '120%' }}
              transition={{ delay: 1.3, duration: 1.6, repeat: Infinity, repeatDelay: 4.5 }}
            />
          )}
        </motion.div>
      </motion.div>

      {/* Mensaje letra por letra con línea de color lateral */}
      <motion.div
        className="relative mb-2 border-l-2 pl-4"
        style={{ borderColor: galaxy.atmosphereColor }}
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.9, duration: 0.8 }}
      >
        <p className="text-sm font-light leading-relaxed text-white/90 sm:text-base" style={{ fontFamily: 'Georgia, serif' }}>
          “
          <TypewriterText text={galaxy.message} delay={1200} reduced={reducedMotion} onDone={() => setTyped(true)} />”
        </p>
      </motion.div>

      </div>

      {/* El botón aparece al final */}
      <div className="relative min-h-[52px] shrink-0 pt-3">
        {typed && (
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            onClick={onClose}
            className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl border border-pink-300/30 bg-gradient-to-r from-purple-600/75 to-pink-600/75 px-5 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-white shadow-[0_0_25px_rgba(236,72,153,0.35)] transition hover:from-purple-500 hover:to-pink-500 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al Universo</span>
          </motion.button>
        )}
      </div>
    </motion.aside>
  );
}
