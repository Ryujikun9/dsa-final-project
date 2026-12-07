import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // With VITE_API_BASE_URL=/api the browser calls the API on this same server, which passes it
    // to the backend. That lets one shared link (e.g. a Cloudflare tunnel) serve both.
    proxy: {
      '/api': 'http://localhost:8080',
    },
    // Allow temporary Cloudflare tunnel links (https://<random>.trycloudflare.com).
    allowedHosts: ['.trycloudflare.com'],
  },
});
