# OUR UNIVERSE

Experiencia romántica 3D (React + Vite + Three.js + Framer Motion + Tailwind). Cada galaxia es un recuerdo. Sitio 100 % estático.

## Instalar y ejecutar
```bash
npm install
npm run dev        # http://localhost:5173 (también accesible desde tu celular en la misma red)
npm run build      # genera /dist
npm run preview
```

## Fotos y datos
- Textos y galaxias: `src/config/universeConfig.js`.
- **Fotos**: copia 8 imágenes en `public/images/` con los nombres `galaxy-1.jpg` … `galaxy-8.jpg`. Aparecen en el centro de cada galaxia y en el panel del recuerdo.
- Música: `public/audio/romantic-piano.mp3` (sin archivo se usa un piano sintetizado).

## Publicar
**Netlify:** conecta el repo (o arrastra `dist`). Build `npm run build`, carpeta `dist` (ya está en `netlify.toml`).

**GitHub Pages:** sube el repo a GitHub > Settings > Pages > Source: *GitHub Actions*. El workflow `.github/workflows/deploy.yml` publica en cada push a `main`. (`base: './'` ya está configurado.)

## Estructura
`src/config` datos · `src/lib` escena 3D, texturas, música · `src/components` interfaz · `src/hooks` música.
