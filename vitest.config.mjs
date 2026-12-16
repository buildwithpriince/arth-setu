import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const pathTo = (file) => fileURLToPath(new URL(file, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // The same shortcut as in jsconfig.json, which Vitest does not read.
      '@': pathTo('.'),
      // This package throws outside the Next.js server, so tests load its empty file.
      // The real app still blocks server files from reaching the browser.
      'server-only': pathTo('./node_modules/server-only/empty.js'),
    },
  },
});
