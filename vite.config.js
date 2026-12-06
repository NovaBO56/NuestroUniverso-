import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => funciona en GitHub Pages (/repo/), Netlify y cualquier hosting estático.
export default defineConfig({
 base: '/NuestroUniverso-/',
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
