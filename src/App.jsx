import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { INITIAL_UNIVERSE_CONFIG } from './config/universeConfig.js';
import UniverseCanvas from './components/UniverseCanvas.jsx';
import StarMessageIntro from './components/StarMessageIntro.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import MemoryPanel from './components/MemoryPanel.jsx';
import MusicPlayer from './components/MusicPlayer.jsx';
import { useMusic } from './hooks/useMusic.js';

export default function App() {
  const config = INITIAL_UNIVERSE_CONFIG;
  const [phase, setPhase] = useState('welcome'); // welcome -> intro (mensaje de estrellas) -> universe
  const [selectedId, setSelectedId] = useState(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  );

  const music = useMusic(INITIAL_UNIVERSE_CONFIG.audioFile, INITIAL_UNIVERSE_CONFIG.audioName);
  const hasEntered = phase === 'universe';
  const selected = useMemo(() => config.galaxies.find((g) => g.id === selectedId) || null, [config.galaxies, selectedId]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = (e) => setReducedMotion(e.matches);
    window.addEventListener('resize', onResize);
    mq.addEventListener?.('change', onMotion);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener?.('change', onMotion);
    };
  }, []);

  // Esc cierra el recuerdo
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSelectedId(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleReady = useCallback(() => setSceneReady(true), []);
  const handleError = useCallback(() => {
    setWebglError(true);
    setSceneReady(true);
  }, []);
  const handleIntroDone = useCallback(() => setPhase('universe'), []);
  const handleSelect = useCallback((id) => setSelectedId(id), []);

  const enter = () => {
    music.start(); // la música necesita una interacción del usuario
    setPhase('intro');
  };

  return (
    <div className="relative h-[100dvh] w-full select-none overflow-hidden bg-[#030308] text-white">
      <UniverseCanvas
        galaxies={config.galaxies}
        hasEntered={hasEntered}
        selectedId={selectedId}
        onSelect={handleSelect}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        onReady={handleReady}
        onError={handleError}
      />

      {/* Viñeta cinematográfica */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{ background: 'radial-gradient(circle at center, transparent 46%, rgba(3,3,10,0.78) 100%)' }}
      />

      {webglError && (
        <div className="absolute inset-x-6 top-24 z-20 rounded-2xl border border-pink-300/30 bg-black/70 p-4 text-center text-xs text-pink-100">
          Tu dispositivo no pudo iniciar los gráficos 3D (WebGL). Prueba con otro navegador o activa la aceleración por hardware.
        </div>
      )}

      <AnimatePresence>
        {phase === 'welcome' && <WelcomeScreen key="welcome" config={config} ready={sceneReady} onEnter={enter} />}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'intro' && (
          <StarMessageIntro
            key="intro"
            lines={config.introLines}
            name={config.recipientName}
            isMobile={isMobile}
            reduced={reducedMotion}
            onDone={handleIntroDone}
          />
        )}
      </AnimatePresence>

      {/* Barra superior */}
      <AnimatePresence>
        {hasEntered && (
          <motion.header
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="pointer-events-none absolute left-0 right-0 top-0 z-20 flex items-start justify-between gap-3 p-4 sm:p-6"
            style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
          >
            <div className="max-w-[62%] sm:max-w-md">
              <div className="mb-1 flex flex-wrap items-center gap-x-2 text-[10px] uppercase tracking-[0.22em] text-pink-200/75 sm:text-[11px]">
                <span>{config.mainTitle}</span>
                <span className="text-white/30">•</span>
                <span>{config.coupleNames}</span>
              </div>
              <p className="text-xs font-light italic leading-snug text-white/85 drop-shadow sm:text-sm md:text-base" style={{ fontFamily: 'Georgia, serif' }}>
                {config.mainQuote}
              </p>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Barra inferior: navegación rápida + música */}
      <AnimatePresence>
        {hasEntered && (
          <motion.footer
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 flex flex-col items-center justify-between gap-2.5 p-3 sm:flex-row sm:p-6"
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          >
            {!selected ? (
              <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/45 px-3 py-1.5 backdrop-blur-xl [scrollbar-width:none]">
                <Compass className="ml-1 h-3.5 w-3.5 shrink-0 text-pink-300" />
                {config.galaxies.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setSelectedId(g.id)}
                    className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[11px] text-white/80 transition hover:bg-white/15 hover:text-white sm:text-xs"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: g.primaryColor, boxShadow: `0 0 8px ${g.atmosphereColor}` }} />
                    <span>{(g.name.includes('·') ? g.name.split('·').pop() : g.name).trim()}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div />
            )}
            <MusicPlayer music={music} reducedMotion={reducedMotion} />
          </motion.footer>
        )}
      </AnimatePresence>

      {/* Destello radial del color de la galaxia */}
      {selected && !reducedMotion && (
        <motion.div
          key={`burst-${selected.id}`}
          className="pointer-events-none absolute inset-0 z-20"
          style={{ background: `radial-gradient(circle at 50% 45%, ${selected.atmosphereColor}77 0%, transparent 55%)` }}
          initial={{ opacity: 0.85, scale: 0.4 }}
          animate={{ opacity: 0, scale: 2.4 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      )}

      <AnimatePresence mode="wait">
        {selected && (
          <MemoryPanel
            key={selected.id}
            galaxy={selected}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
