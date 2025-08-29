import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
    css: true,
    // Mock browser APIs
    environmentOptions: {
      jsdom: {
        resources: 'usable',
      },
    },
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['phaser']
  },
  // Handle global variables for Phaser
  define: {
    global: 'globalThis'
  }
});
