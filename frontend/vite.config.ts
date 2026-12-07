import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// En desarrollo, Vite reenvía /api al backend: el navegador ve un solo origen y no hace falta CORS.
// API_URL permite apuntar a otro puerto si el 8080 está ocupado.
const destinoApi = process.env.API_URL ?? 'http://localhost:8080'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // La escena 3D (three.js) pesa ~1 MB y queda en su propio archivo, que se descarga solo
    // en "/" y nunca en /app. Se sube el límite del aviso para que no tape avisos útiles.
    chunkSizeWarningLimit: 1200,
  },
  server: {
    proxy: {
      '/api': destinoApi,
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
  },
})
