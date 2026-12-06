import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api': {
        target: process.env.WEATHER_BACKEND_URL || 'http://127.0.0.1:18081',
        changeOrigin: true,
      },
    },
  },
  build: {
    rolldownOptions: {
      input: {
        dashboard: resolve(projectRoot, 'index.html'),
        weatherReport: resolve(projectRoot, 'Weather-report-popup/index.html'),
      },
    },
  },
});
