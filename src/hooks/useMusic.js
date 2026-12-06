import { useCallback, useEffect, useRef, useState } from 'react';
import { MusicEngine } from '../lib/MusicEngine.js';

/** Música romántica: archivo -> piano sintetizado, pausa, volumen, silencio y canción propia. */
export function useMusic(defaultSrc, defaultName) {
  const engine = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.55);
  const [muted, setMuted] = useState(false);
  const [trackName, setTrackName] = useState(defaultName);
  const isCustom = useRef(false);

  useEffect(() => {
    engine.current = new MusicEngine(defaultSrc);
    return () => engine.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = useCallback(() => {
    engine.current?.start();
    setPlaying(true);
  }, []);

  const toggle = useCallback(() => {
    if (!engine.current) return;
    if (engine.current.playing) {
      engine.current.pause();
      setPlaying(false);
    } else {
      engine.current.start();
      setPlaying(true);
    }
  }, []);

  const setVolume = useCallback((v) => {
    setVolumeState(v);
    if (v > 0) setMuted(false);
    engine.current?.setVolume(v);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      engine.current?.setVolume(next ? 0 : engine.current.volume || 0.55);
      if (!next && engine.current && engine.current.volume === 0) {
        engine.current.setVolume(0.55);
        setVolumeState(0.55);
      }
      return next;
    });
  }, []);

  const loadCustom = useCallback((file) => {
    if (!file || !engine.current) return;
    engine.current.setCustomFile(file);
    isCustom.current = true;
    setTrackName(file.name);
    setPlaying(engine.current.playing);
  }, []);

  const resetTrack = useCallback(() => {
    if (!engine.current) return;
    engine.current.useDefault(defaultSrc);
    isCustom.current = false;
    setTrackName(defaultName);
  }, [defaultSrc, defaultName]);

  return { playing, volume, muted, trackName, start, toggle, setVolume, toggleMute, loadCustom, resetTrack };
}
