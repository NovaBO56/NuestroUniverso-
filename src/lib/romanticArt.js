// Ilustraciones de demostración (SVG -> data URI). Se usan cuando todavía no hay foto real.
// Cargan al instante y sin problemas de CORS.
export const createRomanticArtDataURI = ({ bg1, bg2, accent, glow, title, motif }) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
      <defs>
        <linearGradient id="sky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="55%" stop-color="${bg2}"/>
          <stop offset="100%" stop-color="#070514"/>
        </linearGradient>
        <radialGradient id="celestialGlow" cx="50%" cy="42%" r="45%">
          <stop offset="0%" stop-color="${glow}" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="${accent}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="${bg1}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="horizonMist" cx="50%" cy="82%" r="60%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#05040d" stop-opacity="0"/>
        </radialGradient>
        <filter id="softBlur">
          <feGaussianBlur stdDeviation="18"/>
        </filter>
      </defs>

      <!-- Fondo atmosférico -->
      <rect width="1200" height="800" fill="url(#sky)"/>
      <circle cx="600" cy="340" r="360" fill="url(#celestialGlow)"/>
      <ellipse cx="600" cy="680" rx="680" ry="220" fill="url(#horizonMist)"/>

      <!-- Estrellas y destellos -->
      <g fill="#ffffff" opacity="0.85">
        <circle cx="180" cy="140" r="2.5"/><circle cx="290" cy="95" r="1.8"/><circle cx="430" cy="170" r="3"/>
        <circle cx="770" cy="130" r="2.2"/><circle cx="940" cy="185" r="2.8"/><circle cx="1040" cy="110" r="1.6"/>
        <circle cx="140" cy="320" r="2"/><circle cx="1080" cy="340" r="2.4"/><circle cx="860" cy="260" r="1.9"/>
        <circle cx="330" cy="260" r="2.2"/><circle cx="510" cy="110" r="1.7"/><circle cx="690" cy="105" r="2.6"/>
      </g>

      <!-- Luna / Astro romántico de fondo -->
      <circle cx="600" cy="325" r="135" fill="${glow}" opacity="0.22" filter="url(#softBlur)"/>
      <circle cx="600" cy="325" r="92" fill="${glow}" opacity="0.88"/>
      <circle cx="632" cy="305" r="82" fill="${bg2}" opacity="0.32"/>

      <!-- Ondas / Montañas / Paisaje cinematográfico -->
      ${
        motif === 'ocean'
          ? `<path d="M0,560 Q300,520 600,555 T1200,545 L1200,800 L0,800 Z" fill="#09071a" opacity="0.88"/>
             <path d="M0,610 Q320,585 620,610 T1200,595 L1200,800 L0,800 Z" fill="#050410"/>
             <ellipse cx="600" cy="615" rx="180" ry="16" fill="${glow}" opacity="0.35" filter="url(#softBlur)"/>`
          : motif === 'mountains'
          ? `<path d="M0,620 L240,440 L450,570 L660,410 L910,565 L1200,430 L1200,800 L0,800 Z" fill="#0b081f" opacity="0.85"/>
             <path d="M0,650 Q600,570 1200,650 L1200,800 L0,800 Z" fill="#05040f"/>`
          : `<path d="M0,635 Q360,565 600,590 T1200,630 L1200,800 L0,800 Z" fill="#070514"/>`
      }

      <!-- Silueta artística de la pareja contemplando el horizonte estelar -->
      <g transform="translate(600, 565)" fill="#04030a">
        <!-- Persona 1 (izquierda) -->
        <circle cx="-26" cy="-78" r="17"/>
        <path d="M-46,-56 C-46,-64 -10,-64 -8,-52 L-4,28 L-44,28 Z"/>
        <!-- Persona 2 (derecha, apoyada suavemente) -->
        <circle cx="18" cy="-70" r="15.5"/>
        <path d="M0,-50 C4,-58 34,-58 38,-46 L44,28 L-2,28 Z"/>
        <!-- Brazos entrelazados -->
        <path d="M-12,-42 Q4,-34 14,-42" stroke="#04030a" stroke-width="11" stroke-linecap="round" fill="none"/>
      </g>

      <!-- Destellos sutiles alrededor de la pareja -->
      <circle cx="596" cy="465" r="48" fill="${glow}" opacity="0.22" filter="url(#softBlur)"/>
      <text x="600" y="745" text-anchor="middle" fill="#ffffff" fill-opacity="0.42"
            font-family="Georgia, serif" font-size="22" letter-spacing="8">${title.toUpperCase()}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
