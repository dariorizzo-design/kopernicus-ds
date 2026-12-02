// Prototipo Kopernicus: app a parte che usa i componenti veri della libreria (importati da ../src, non copiati).
// Si avvia con `npm run prototype` (http://localhost:5174).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  plugins: [react()],
  resolve: { alias: { '@ds': path.resolve(here, '../src') } },
  server: { port: 5174, strictPort: true },
  css: {
    preprocessorOptions: {
      scss: {
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
      },
    },
  },
});
