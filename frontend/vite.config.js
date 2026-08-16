import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      // Public API (student frontend)
      '/api/v1': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Admin API
      '/api/admin': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})

