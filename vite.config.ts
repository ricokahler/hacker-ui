import { fileURLToPath } from 'node:url';
import flair from 'flair/vite';
import { defineConfig } from 'vite';
import { measure } from './scripts/measure.ts';

// The Flair project is the whole repository: the site and the components it
// styles are compiled into one stylesheet.
const root = fileURLToPath(new URL('.', import.meta.url));

// HackerUI needs light-dark() and relative colors, so the stylesheet ships
// as written instead of being rewritten for browsers without them.
const cssTarget = ['chrome123', 'firefox128', 'safari18'];

export default defineConfig(async ({ isPreview }) => ({
  root: 'site',
  plugins: [flair({ root })],
  resolve: { tsconfigPaths: true },
  build: { outDir: 'dist', emptyOutDir: true, cssTarget },
  define: isPreview ? {} : { __FACTS__: JSON.stringify(await measure(root, cssTarget)) },
}));
