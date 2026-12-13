import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [preact()],
  test: { environment: 'jsdom', globals: true, setupFiles: ['tests/setup.ts'] },
});
