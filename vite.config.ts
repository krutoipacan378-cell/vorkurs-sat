/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5190, strictPort: true },
  preview: { port: 5191, strictPort: true },
  build: {
    chunkSizeWarningLimit: 700,
    // Банк и формулы отдельными файлами: грузятся параллельно и не скачиваются заново, когда меняется только код.
    rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'bank', test: /content[\\/]rw\.json/ },
      { name: 'katex', test: /node_modules[\\/]katex/ },
      { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
    ] } } },
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
