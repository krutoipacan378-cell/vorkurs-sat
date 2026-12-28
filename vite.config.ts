import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Собирает sw.js со списком файлов: после первого захода сайт работает без сети. */
const offline = (): Plugin => ({
  name: 'offline', apply: 'build', enforce: 'post',
  generateBundle(_, bundle) {
    // Шрифты KaTeX лежат в трёх форматах, браузерам хватает woff2. Чтение PDF тяжёлое и нужно редко: попадёт в кэш, когда понадобится.
    const files = Object.keys(bundle).filter((f) => f.startsWith('assets/') && !/\.(ttf|woff|map)$/.test(f) && !/pdf/.test(f)).sort();
    const src = readFileSync('scripts/sw.js', 'utf8'), version = createHash('sha256').update(src + files.join()).digest('hex').slice(0, 12);
    const list = ['./', 'icon.svg', 'manifest.webmanifest', 'icon-192.png', ...files];
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: src.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(list)) });
  },
});

export default defineConfig({
  base: './',
  plugins: [react(), offline()],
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
