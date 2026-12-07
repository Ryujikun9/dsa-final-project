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
      '/api': {
        target: 'http://localhost:8080',
        // To the browser this is a same-site call, so CORS doesn't apply. Drop the Origin header so
        // the backend doesn't reject sign-in/save as a cross-site request when opened via a tunnel link.
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));
        },
      },
    },
    // Allow temporary Cloudflare tunnel links (https://<random>.trycloudflare.com).
    allowedHosts: ['.trycloudflare.com'],
  },
});
