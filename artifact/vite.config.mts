// Builds the website as one static page for the claude.ai artifact link: `npm run build:artifact` → artifact-dist/
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

const here = import.meta.dirname;
const src = path.resolve(here, '../src');

export default defineConfig({
  root: here,
  base: './', // relative asset paths: the artifact serves its files next to the page
  plugins: [react()],
  resolve: {
    alias: [
      { find: 'next/link', replacement: path.resolve(here, 'shims/link.tsx') },
      { find: 'next/navigation', replacement: path.resolve(here, 'shims/navigation.ts') },
      { find: /^@\//, replacement: `${src}/` },
    ],
  },
  build: {
    outDir: path.resolve(here, '../artifact-dist'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
});
