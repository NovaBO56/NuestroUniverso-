/**
 * Motor de música:
 *  1) intenta reproducir un archivo (public/audio/romantic-piano.mp3 o la canción subida),
 *  2) si no existe, usa un piano romántico sintetizado con Web Audio API.
 * Todo pasa por un GainNode: así el volumen funciona también en iPhone
 * (iOS ignora HTMLMediaElement.volume).
 */
export class MusicEngine {
  constructor(defaultSrc) {
    this.ctx = null;
    this.master = null;
    this.fx = null;
    this.playing = false;
    this.volume = 0.55;
    this.timer = null;
    this.step = 0;
    this.el = null;
    this.node = null;
    this.objectUrl = null;
    if (defaultSrc) this._attach(defaultSrc);
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);

      // pequeño eco/reverberación para dar atmósfera al piano
      const delay = this.ctx.createDelay(1);
      delay.delayTime.value = 0.34;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.34;
      const tone = this.ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 2200;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.3;
      delay.connect(tone);
      tone.connect(feedback);
      feedback.connect(delay);
      tone.connect(wet);
      wet.connect(this.master);
      this.fx = delay;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  _attach(src) {
    this._detach();
    const a = new Audio();
    a.loop = true;
    a.preload = 'auto';
    a.crossOrigin = 'anonymous';
    a.addEventListener('error', () => {
      if (this.el !== a) return;
      this._detach();
      if (this.playing) this._startSynth();
    });
    a.src = src;
    this.el = a;
  }

  _detach() {
    const old = this.el;
    this.el = null;
    if (this.node) {
      try { this.node.disconnect(); } catch { /* noop */ }
      this.node = null;
    }
    if (old) {
      old.pause();
      old.removeAttribute('src');
      old.load();
    }
  }

  /** Canción propia (MP3/WAV). */
  setCustomFile(file) {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = URL.createObjectURL(file);
    this._stopSynth();
    this._attach(this.objectUrl);
    if (this.playing) this.start();
  }

  /** Volver al piano por defecto. */
  useDefault(defaultSrc) {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = null;
    this._stopSynth();
    if (defaultSrc) this._attach(defaultSrc);
    else this._detach();
    if (this.playing) this.start();
  }

  start() {
    this._ensureCtx();
    this.playing = true;
    this._stopSynth();
    if (this.el) {
      if (!this.node) {
        try {
          this.node = this.ctx.createMediaElementSource(this.el);
          this.node.connect(this.master);
        } catch { /* ya conectado */ }
      }
      const p = this.el.play();
      if (p && p.catch) {
        p.catch((e) => {
          if (e && e.name === 'NotSupportedError') {
            this._detach();
            if (this.playing) this._startSynth();
          }
        });
      }
    } else {
      this._startSynth();
    }
  }

  pause() {
    this.playing = false;
    this._stopSynth();
    if (this.el) this.el.pause();
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
  }

  destroy() {
    this.pause();
    this._detach();
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  // ---------------------------------------------------------------- piano
  _note(freq, duration = 2.6, peak = 0.14) {
    if (!this.ctx || !this.playing) return;
    const now = this.ctx.currentTime;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    const harm = this.ctx.createGain();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, now);
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 2, now);
    harm.gain.setValueAtTime(0.035, now);
    harm.gain.exponentialRampToValueAtTime(0.0008, now + duration * 0.65);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4.5, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + duration);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    o1.connect(filter);
    o2.connect(harm);
    harm.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    env.connect(this.fx);
    o1.start(now);
    o2.start(now);
    o1.stop(now + duration + 0.05);
    o2.stop(now + duration + 0.05);
  }

  _startSynth() {
    if (this.timer || !this.ctx) return;
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0]
    ];
    const melody = [
      659.25, 587.33, 523.25, 493.88, 523.25, 659.25, 783.99, 659.25,
      587.33, 523.25, 440.0, 523.25, 493.88, 587.33, 493.88, 392.0
    ];
    const tick = () => {
      if (!this.playing || this.el) return;
      const bar = Math.floor(this.step / 4) % chords.length;
      if (this.step % 4 === 0) {
        const c = chords[bar];
        this._note(c[0] * 0.5, 4.2, 0.12);
        this._note(c[1], 3.8, 0.065);
        this._note(c[2], 3.8, 0.065);
      }
      this._note(melody[this.step % melody.length], 2.5, 0.09);
      this.step += 1;
    };
    tick();
    this.timer = setInterval(tick, 760);
  }

  _stopSynth() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
