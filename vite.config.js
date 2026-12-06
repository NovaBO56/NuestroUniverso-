import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => funciona en GitHub Pages (/NuestroUniverso-/), Netlify y cualquier hosting estático.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'], motion: ['framer-motion'] }
      }
    }
  }
});
