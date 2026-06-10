import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  build: {
    target: 'es2020',
    sourcemap: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Split vendor libraries into separate chunks to improve cache hit rate
        manualChunks: {
          react: ['react', 'react-dom'],
          antd: ['antd'],
          vendor: ['recharts', 'dayjs'],
        },
      },
    },
    chunkSizeWarningLimit: 500,
  },

  server: {
    port: 3000,
    open: false,
  },

  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      thresholds: {
        lines: 75,
        functions: 75,
        branches: 75,
        statements: 75,
      },
    },
  },
});
