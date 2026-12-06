import * as THREE from 'three';

/**
 * Textura del disco de cada galaxia: halo nebular + brazos pintados + la FOTO
 * fundida en el núcleo luminoso (recortada en círculo y mezclada con polvo
 * estelar; nunca un rectángulo pegado).
 * Devuelve { texture, setImage(url), dispose() } para poder cambiar la foto sin
 * reconstruir la escena.
 */
export function createGalaxyTexture(galaxy, { size = 1024, anisotropy = 4 } = {}) {
  const {
    primaryColor,
    secondaryColor = '#090617',
    atmosphereColor,
    arms = 3,
    galaxyType = 'spiral'
  } = galaxy;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;

  const k = size / 1024;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.48;
  let alive = true;
  let token = 0;
  let image = null;

  // Foto central: lienzo aparte, recortado en círculo con borde suave y aro de luz
  const PS = 512;
  const photoCanvas = document.createElement('canvas');
  photoCanvas.width = PS;
  photoCanvas.height = PS;
  const pctx = photoCanvas.getContext('2d');
  const photoTexture = new THREE.CanvasTexture(photoCanvas);
  photoTexture.colorSpace = THREE.SRGBColorSpace;
  photoTexture.anisotropy = anisotropy;

  const paintPhoto = () => {
    if (!alive) return;
    const c = PS / 2;
    const R = PS * 0.46;
    pctx.clearRect(0, 0, PS, PS);
    if (image) {
      pctx.save();
      pctx.beginPath();
      pctx.arc(c, c, R, 0, Math.PI * 2);
      pctx.clip();
      const ratio = image.width / image.height;
      let w = R * 2;
      let h = w / ratio;
      if (h < R * 2) {
        h = R * 2;
        w = h * ratio;
      }
      pctx.drawImage(image, c - w / 2, c - h / 2, w, h);
      // viñeta muy suave en el borde para fundirla con la galaxia
      const edge = pctx.createRadialGradient(c, c, R * 0.82, c, c, R);
      edge.addColorStop(0, 'rgba(0,0,0,0)');
      edge.addColorStop(1, 'rgba(10,6,30,0.55)');
      pctx.fillStyle = edge;
      pctx.fillRect(0, 0, PS, PS);
      pctx.restore();
    }
    // aro luminoso
    pctx.lineWidth = PS * 0.018;
    pctx.strokeStyle = atmosphereColor;
    pctx.shadowColor = primaryColor;
    pctx.shadowBlur = PS * 0.05;
    pctx.beginPath();
    pctx.arc(c, c, R, 0, Math.PI * 2);
    pctx.stroke();
    pctx.shadowBlur = 0;
    photoTexture.needsUpdate = true;
  };

  const paint = () => {
    if (!alive) return;
    ctx.clearRect(0, 0, size, size);
    ctx.globalAlpha = 1;

    // 1. Halo nebular exterior
    const halo = ctx.createRadialGradient(cx, cy, maxR * 0.08, cx, cy, maxR);
    halo.addColorStop(0, atmosphereColor);
    halo.addColorStop(0.28, primaryColor);
    halo.addColorStop(0.68, secondaryColor);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = galaxyType === 'ring' ? 0.4 : 0.72;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Estructura según el tipo de galaxia
    ctx.save();
    ctx.translate(cx, cy);
    if (galaxyType === 'spiral' || galaxyType === 'barred') {
      const nArms = galaxyType === 'barred' ? 2 : arms;
      for (let arm = 0; arm < nArms; arm++) {
        const offset = (arm / nArms) * Math.PI * 2;
        for (let step = 0; step < 90; step++) {
          const t = step / 90;
          const r = maxR * (galaxyType === 'barred' ? 0.3 + t * 0.62 : 0.14 + t * 0.78);
          const ang = offset + t * (galaxyType === 'barred' ? 3.0 : 3.6);
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r;
          const blob = (1 - t * 0.55) * 48 * k;
          const g = ctx.createRadialGradient(px, py, 2 * k, px, py, blob);
          g.addColorStop(0, atmosphereColor);
          g.addColorStop(0.45, primaryColor);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = (1 - t * 0.75) * 0.34;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, blob, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (galaxyType === 'barred') {
        // Barra central luminosa
        ctx.save();
        ctx.rotate(-0.25);
        ctx.scale(1, 0.22);
        const bar = ctx.createRadialGradient(0, 0, 0, 0, 0, maxR * 0.5);
        bar.addColorStop(0, atmosphereColor);
        bar.addColorStop(0.5, primaryColor);
        bar.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = bar;
        ctx.beginPath();
        ctx.arc(0, 0, maxR * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (galaxyType === 'ring') {
      const ring = ctx.createRadialGradient(0, 0, maxR * 0.5, 0, 0, maxR * 0.9);
      ring.addColorStop(0, 'rgba(0,0,0,0)');
      ring.addColorStop(0.45, primaryColor);
      ring.addColorStop(0.6, atmosphereColor);
      ring.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = ring;
      ctx.beginPath();
      ctx.arc(0, 0, maxR * 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // elíptica: resplandor suave y difuso
      const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, maxR * 0.8);
      soft.addColorStop(0, atmosphereColor);
      soft.addColorStop(0.5, primaryColor);
      soft.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = soft;
      ctx.beginPath();
      ctx.arc(0, 0, maxR * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // 4. Anillo de polvo estelar alrededor del núcleo
    const coreRing = ctx.createRadialGradient(cx, cy, maxR * 0.36, cx, cy, maxR * 0.54);
    coreRing.addColorStop(0, 'rgba(255,255,255,0)');
    coreRing.addColorStop(0.5, atmosphereColor);
    coreRing.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = coreRing;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.54, 0, Math.PI * 2);
    ctx.fill();

    // 5. Estrellas incrustadas
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 200; i++) {
      const ang = (i * 137.5 * Math.PI) / 180;
      const dist = maxR * (0.44 + ((i * 29) % 100) * 0.005);
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : atmosphereColor;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, (1 + (i % 3) * 0.6) * k, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    texture.needsUpdate = true;
  };

  const setImage = (url, fallback = galaxy.fallbackUrl) => {
    const my = ++token;
    if (!url) {
      image = null;
      paint();
      paintPhoto();
      return;
    }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (my !== token || !alive) return;
      image = img;
      paintPhoto();
    };
    img.onerror = () => {
      if (my !== token || !alive) return;
      if (fallback && url !== fallback) {
        setImage(fallback, null); // la foto no existe aún: arte de respaldo
        return;
      }
      image = null;
      paintPhoto();
    };
    img.src = url;
  };

  paint();
  paintPhoto();
  setImage(galaxy.imageUrl);

  return {
    texture,
    photoTexture,
    setImage,
    dispose: () => {
      alive = false;
      token++;
      texture.dispose();
      photoTexture.dispose();
    }
  };
}
