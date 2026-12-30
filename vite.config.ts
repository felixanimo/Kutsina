import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three')) return 'vendor-three';
            if (id.includes('lucide-react')) return 'vendor-icons';
            return 'vendor-react';
          }
          if (id.includes('/src/data/') || id.includes('\\src\\data\\')) {
            return 'kutsina-data';
          }
          if (
            id.includes('CuttingBoardSVG') ||
            id.includes('knifeSilhouettes')
          ) {
            return 'kutsina-board';
          }
          return undefined;
        },
      },
    },
  },
});
