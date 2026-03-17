import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/', // CRITICAL: Ensure assets are loaded from root path in production
  server: {
    host: '0.0.0.0',
    port: 60404,
    hmr: {
      overlay: true
    },
    // Proxy API requests to backend server
    // CRITICAL: Must configure cookie handling for authentication to work!
    proxy: {
      '/api': {
        target: 'http://localhost:5142',
        changeOrigin: false, // Preserve original Host header
        secure: false,
        // CRITICAL: Rewrite cookies so they work through the proxy
        cookieDomainRewrite: {
          '*': '' // Remove domain from cookies (makes them work for any domain)
        },
        cookiePathRewrite: {
          '*': '/' // Ensure cookies are valid for root path
        },
      },
      // Proxy static files (images, uploads) to backend server
      '/images': {
        target: 'http://localhost:5142',
        changeOrigin: false,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:5142',
        changeOrigin: false,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: undefined, // Disable manual chunking to prevent chunk loading errors
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    },
    cssCodeSplit: true,
    sourcemap: true,
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000
  },
  css: {
    devSourcemap: true
  },
  // Force clear cache on every start
  cacheDir: '.vite-cache'
})
