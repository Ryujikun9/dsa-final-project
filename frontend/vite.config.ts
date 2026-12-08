import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // Forward /api calls to the Java backend, so phones on the same Wi-Fi can use it too.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
});