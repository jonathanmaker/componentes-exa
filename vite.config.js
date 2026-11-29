import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuración de Vite optimizada con separación de chunks para Web (Netlify) y Móvil (Cordova)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-vendor': [
            'firebase/app',
            'firebase/firestore',
            'firebase/auth',
            'firebase/storage'
          ]
        }
      }
    }
  }
});
