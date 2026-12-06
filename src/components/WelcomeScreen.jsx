import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function WelcomeScreen({ config, ready, onEnter }) {
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: 'blur(12px)' }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-[#030308]/70 via-[#070414]/55 to-[#030308]/85 px-6 text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.9 }}
        className="flex max-w-2xl flex-col items-center"
      >
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs uppercase tracking-[0.28em] text-pink-200/90 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-pink-300" />
          {config.coupleNames}
        </span>
        <h1
          className="mb-5 bg-gradient-to-r from-white via-purple-100 to-pink-200 bg-clip-text text-4xl font-light tracking-[0.22em] text-transparent drop-shadow-[0_0_35px_rgba(232,121,249,0.35)] sm:text-6xl md:text-7xl"
          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
        >
          {config.mainTitle}
        </h1>
        <p className="mb-10 max-w-lg text-base font-light leading-relaxed tracking-wide text-purple-100/80 sm:text-xl">
          {config.welcomeSubtitle}
        </p>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onEnter}
          disabled={!ready}
          className="group inline-flex min-h-[52px] items-center gap-3 rounded-full border border-pink-300/40 bg-gradient-to-r from-purple-600/80 via-fuchsia-600/80 to-pink-600/80 px-8 py-4 text-xs font-medium uppercase tracking-[0.25em] text-white shadow-[0_0_40px_rgba(217,70,239,0.45)] transition-all duration-500 hover:shadow-[0_0_60px_rgba(244,114,182,0.75)] disabled:cursor-wait disabled:opacity-60 sm:px-10 sm:text-sm"
        >
          <span>{ready ? 'ABRIR MI UNIVERSO' : 'CARGANDO ESTRELLAS...'}</span>
          <Sparkles className="h-4 w-4 text-pink-200 transition-transform group-hover:rotate-12" />
        </motion.button>
        <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-white/40">
          Activa el sonido para una experiencia inmersiva
        </p>
      </motion.div>
    </motion.div>
  );
}
