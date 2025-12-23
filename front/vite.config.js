import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',       // Listen on all network interfaces
    port: 5173,             // Your Vite dev port
    strictPort: false,      // Allow fallback port if busy
    https: false,           // Disable HTTPS for dev
    cors: true,             // Enable CORS for all origins
    allowedHosts: [
      'befittingly-uncapitulated-brayan.ngrok-free.dev'
    ],
    proxy: {
      '/api/v1': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
