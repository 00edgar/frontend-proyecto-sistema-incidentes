import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/**
 * Configuración por entorno (`--mode development | test | staging | production`).
 * Las variables con prefijo VITE_ llegan al navegador; API_PROXY_TARGET solo la usa
 * el servidor de desarrollo para reenviar /api y /api-docs al backend y evitar CORS.
 */
export default defineConfig(({ mode }) => {
  const entorno = loadEnv(mode, process.cwd(), '');
  const destinoApi = entorno.API_PROXY_TARGET || 'http://localhost:3000';
  const proxy = {
    '/api': { target: destinoApi, changeOrigin: true },
    '/api-docs': { target: destinoApi, changeOrigin: true },
  };

  return {
    plugins: [react()],
    define: { __APP_VERSION__: JSON.stringify(version) },
    server: { port: Number(entorno.DEV_PORT || 5173), proxy },
    preview: { port: Number(entorno.PREVIEW_PORT || 4173), proxy },
    build: { sourcemap: mode !== 'production' },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.js'],
      css: false,
    },
  };
});
