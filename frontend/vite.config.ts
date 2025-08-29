import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/health': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/version': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/config': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/ordinals': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/battle': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/game': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/js': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/images': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/ooapi': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    },
    // Enable CORS for iframe loading
    cors: true,
    // Allow iframe embedding
    headers: {
      'X-Frame-Options': 'SAMEORIGIN'
    }
  },
  // Configure build options for Phaser
  build: {
    target: 'esnext',
    rollupOptions: {
      external: [],
      output: {
        // Ensure proper asset handling
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.')
          const ext = info[info.length - 1]
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`
          }
          if (/mp4|webm|ogg|mp3|wav|flac|aac/i.test(ext)) {
            return `assets/media/[name]-[hash][extname]`
          }
          return `assets/[name]-[hash][extname]`
        }
      }
    }
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['phaser']
  },
  // Handle global variables for Phaser
  define: {
    global: 'globalThis'
  }
})
