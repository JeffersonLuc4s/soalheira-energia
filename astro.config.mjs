import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  build: { format: 'file', inlineStylesheets: 'never', assetsPrefix: '.' },
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
