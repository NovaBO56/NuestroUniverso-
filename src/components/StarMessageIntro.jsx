import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Mensaje formado con estrellas: miles de partículas viajan desde todo el cielo,
 * se acomodan para escribir el texto (Georgia cursiva), titilan ~9 s y se
 * dispersan hacia afuera revelando el universo. Tocar (pasados 1,5 s) lo salta.
 */
export default function StarMessageIntro({ lines, name, isMobile, reduced, onDone }) {
  const canvasRef = useRef(null);
  const skipRef = useRef(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let W = 0;
    let H = 0;
    let lastW = 0;
    let particles = [];
    let ambient = [];
    let leaveAt = null;
    let finished = false;
    const t0 = performance.now();
    const HOLD_END = reduced ? 3800 : 9500;
    const LEAVE_MS = reduced ? 500 : 1500;
    const maxPts = isMobile ? 4000 : 6500;

    const build = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      lastW = W;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rows = [
        ...lines.map((t) => ({ t, k: 1, c: '#dbe7ff' })),
        { t: name, k: 1.5, c: '#ff9fd0' }
      ];
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const o = off.getContext('2d', { willReadFrequently: true });
      const fontOf = (k, px) => `${k > 1 ? '800' : '700'} italic ${px}px Georgia, 'Times New Roman', serif`;
      let maxW = 1;
      rows.forEach((r) => {
        o.font = fontOf(r.k, 100 * r.k);
        maxW = Math.max(maxW, o.measureText(r.t).width);
      });
      const fs = Math.min((W * 0.88 * 100) / maxW, isMobile ? 52 : 78);
      const heights = rows.map((r) => fs * r.k * 1.5);
      const total = heights.reduce((a, b) => a + b, 0);
      let y = (H - total) / 2;
      const bands = [];
      o.fillStyle = '#fff';
      o.strokeStyle = '#fff';
      o.lineJoin = 'round';
      o.textAlign = 'center';
      o.textBaseline = 'middle';
      rows.forEach((r, i) => {
        o.font = fontOf(r.k, fs * r.k);
        o.lineWidth = Math.max(0.8, fs * 0.028); // letras más gruesas y legibles
        o.strokeText(r.t, W / 2, y + heights[i] / 2);
        o.fillText(r.t, W / 2, y + heights[i] / 2);
        bands.push({ top: y, bottom: y + heights[i], c: r.c });
        y += heights[i];
      });

      const data = o.getImageData(0, 0, W, H).data;
      let pts = [];
      for (let step = 1; step <= 4; step++) {
        pts = [];
        for (let py = 0; py < H; py += step) {
          for (let px = 0; px < W; px += step) {
            if (data[(py * W + px) * 4 + 3] > 140) pts.push([px, py]);
          }
        }
        if (pts.length <= maxPts * 1.8) break;
      }
      if (pts.length > maxPts) {
        for (let i = 0; i < maxPts; i++) {
          const j = i + Math.floor(Math.random() * (pts.length - i));
          [pts[i], pts[j]] = [pts[j], pts[i]];
        }
        pts = pts.slice(0, maxPts);
      }
      const size = (isMobile ? 0.85 : 0.7) * Math.max(1, Math.sqrt(1900 / Math.max(pts.length, 1)) * 0.6 + 0.4);
      particles = pts.map(([tx, ty]) => {
        const band = bands.find((b) => ty >= b.top && ty < b.bottom) || bands[0];
        return {
          tx, ty,
          sx: reduced ? tx : Math.random() * W,
          sy: reduced ? ty : Math.random() * H,
          d: Math.random() * 2200,
          dur: 1700 + Math.random() * 1500,
          r: size + Math.random() * 0.8,
          ph: Math.random() * 6.28,
          tw: 1.5 + Math.random() * 3,
          c: band.c
        };
      });
      ambient = Array.from({ length: isMobile ? 90 : 160 }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.4 + Math.random() * 1.1, ph: Math.random() * 6.28, tw: 0.6 + Math.random() * 1.8
      }));
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const t = now - t0;
      if (leaveAt === null && (t > HOLD_END || (skipRef.current && t > 1500))) leaveAt = now;
      const q = leaveAt === null ? 0 : Math.min((now - leaveAt) / LEAVE_MS, 1);

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const a of ambient) {
        ctx.globalAlpha = Math.max(0, (0.25 + 0.35 * Math.sin((t / 700) * a.tw + a.ph)) * (1 - q));
        ctx.fillStyle = '#cfd6ff';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, 6.2832);
        ctx.fill();
      }

      const cx = W / 2;
      const cy = H / 2;
      for (const p of particles) {
        const k = reduced ? 1 : Math.min(Math.max((t - 500 - p.d) / p.dur, 0), 1);
        const e = 1 - Math.pow(1 - k, 3);
        let x = p.sx + (p.tx - p.sx) * e;
        let y = p.sy + (p.ty - p.sy) * e;
        if (!reduced) {
          x += (1 - e) * Math.sin(t / 450 + p.ph) * 8;
          y += (1 - e) * Math.cos(t / 520 + p.ph) * 8;
        }
        // titileo de las estrellas mientras el mensaje se mantiene
        let alpha = k < 1 ? 0.35 + 0.65 * e : reduced ? 0.9 : 0.78 + 0.22 * Math.sin((t / 260) * p.tw + p.ph);
        if (q > 0) {
          const dx = p.tx - cx;
          const dy = p.ty - cy;
          const len = Math.hypot(dx, dy) || 1;
          x += (dx / len) * q * q * 190;
          y += (dy / len) * q * q * 190;
          alpha *= 1 - q;
        }
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(alpha, 0);
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, 6.2832);
        ctx.fill();
        if (p.r > 1.2 && k >= 1) {
          ctx.globalAlpha = Math.max(alpha, 0) * 0.1;
          ctx.beginPath();
          ctx.arc(x, y, p.r * 2.6, 0, 6.2832);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (q >= 1 && !finished) {
        finished = true;
        doneRef.current?.();
      }
    };

    build();
    raf = requestAnimationFrame(frame);
    // ignorar cambios de alto (barra del navegador móvil): solo reconstruir si cambia el ancho
    const onResize = () => {
      if (window.innerWidth !== lastW) build();
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [lines, name, isMobile, reduced]);

  return (
    <motion.div
      className="absolute inset-0 z-40"
      style={{
        background: 'radial-gradient(circle at center, rgba(10,5,28,0.6), rgba(2,2,7,0.94))',
        touchAction: 'none'
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.1 }}
      onPointerDown={() => {
        skipRef.current = true;
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <motion.p
        className="absolute bottom-10 left-0 right-0 text-center text-[11px] uppercase tracking-[0.3em] text-white/45"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, duration: 1.5 }}
      >
        Toca para continuar
      </motion.p>
    </motion.div>
  );
}
