import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
          if (id.includes('src/data/curriculum') || id.includes('src/data/assessments')) {
            return 'vet-content';
          }
          return undefined;
        },
      },
    },
  },
});
