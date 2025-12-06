import { defineConfig } from 'vite'

export default defineConfig({
  // Enable ES modules for better compatibility
  esbuild: {
    target: 'es2020'
  },
  // Configure server for development
  server: {
    port: 3000,
    open: true
  },
  // Build configuration
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets'
  }
})