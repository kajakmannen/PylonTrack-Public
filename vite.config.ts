import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages project sites are served from /<repository>/.
// Override with VITE_BASE_PATH when deploying elsewhere.
const PAGES_BASE_PATH = '/PylonTrack-Public/';

// `vite preview` serves the production build, so it needs the same base as the build.
export default defineConfig(({ command, isPreview }) => ({
  base: process.env.VITE_BASE_PATH ?? (command === 'build' || isPreview ? PAGES_BASE_PATH : '/'),
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    css: false,
  },
}));
