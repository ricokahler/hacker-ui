import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { measure } from './scripts/measure';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Until Flair's compiler ships, the site runs Flair's reference runtime from
// .flair (see scripts/setup-flair.sh). Switching to the compiled package
// changes this file only.
const alias = [
  { find: /^flair$/, replacement: local('.flair/packages/flair/src/index.ts') },
  { find: /^hacker-ui$/, replacement: local('src/index.ts') },
  { find: /^hacker-ui\/react$/, replacement: local('src/react/index.ts') },
];

export default defineConfig(async ({ isPreview }) => ({
  root: 'site',
  build: { outDir: 'dist', emptyOutDir: true },
  resolve: { alias },
  define: isPreview ? {} : { __FACTS__: JSON.stringify(await measure(alias)) },
}));
