import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// En desarrollo, las peticiones a /backend/* se reenvían a la API
// (API_PROXY_TARGET, por defecto http://localhost:3000). Así el cliente
// funciona en local sin depender de CORS. En producción se usa
// VITE_API_URL con la URL completa de la API.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET || 'http://localhost:3000';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/backend': {
          target,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/backend/, ''),
        },
      },
    },
  };
});
