import React from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

export default function MusicPlayer({ music, reducedMotion }) {
  const active = music.playing && !music.muted;
  return (
    <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/15 bg-black/55 px-3 py-2 shadow-lg backdrop-blur-xl sm:gap-3 sm:px-4">
      <button
        onClick={music.toggle}
        aria-label={music.playing ? 'Pausar música' : 'Reproducir música'}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600/80 to-pink-500/80 text-white transition hover:brightness-110 active:scale-95"
      >
        {music.playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
      </button>

      {/* Indicador visual de música activa */}
      <div className="flex h-4 w-5 items-end gap-[3px]" aria-hidden="true">
        {[0.7, 1, 0.5, 0.85].map((h, i) => (
          <span
            key={i}
            className={`w-[3px] rounded-full bg-pink-300 ${active && !reducedMotion ? 'eq-bar' : ''}`}
            style={{
              height: active ? `${h * 100}%` : '25%',
              animationDelay: `${i * 0.15}s`,
              animationDuration: `${0.6 + i * 0.17}s`
            }}
          />
        ))}
      </div>

      <div className="hidden max-w-[140px] truncate text-[11px] text-white/75 md:block">{music.trackName}</div>

      <button
        onClick={music.toggleMute}
        aria-label={music.muted ? 'Activar sonido' : 'Silenciar'}
        className="flex h-9 w-9 items-center justify-center text-white/75 transition hover:text-white"
      >
        {music.muted || music.volume === 0 ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4 text-purple-200" />}
      </button>

      <input
        type="range"
        min="0"
        max="1"
        step="0.02"
        value={music.muted ? 0 : music.volume}
        onChange={(e) => music.setVolume(parseFloat(e.target.value))}
        aria-label="Volumen de la música"
        className="w-16 cursor-pointer sm:w-24"
      />
    </div>
  );
}
