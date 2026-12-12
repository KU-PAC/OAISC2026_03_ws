import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // Resolve the sample from this file, including when launched from sample/.
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  base: './',
  server: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: { outDir: 'dist' },
});
