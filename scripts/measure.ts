import { gzipSync } from 'node:zlib';
import flair from 'flair/vite';
import { build } from 'vite';

export type Facts = { components: number; css: number; js: number };

type Output = { name?: string; exports?: string[]; fileName: string; code?: string; source?: string | Uint8Array };

/**
 * What the site says about HackerUI, measured from a compiled, minified
 * build of the package alone: the number of components, and the gzipped
 * bytes of its stylesheet and of all the JavaScript it ships.
 */
export async function measure(root: string, cssTarget: string[]): Promise<Facts> {
  const [{ output }] = (await build({
    configFile: false,
    logLevel: 'silent',
    root,
    plugins: [flair({ root, include: ['src/**'] })],
    // Otherwise `vite dev` would measure the development JSX transform.
    oxc: { jsx: { development: false } },
    build: {
      write: false,
      cssTarget,
      // A CSS file can only be an entry when CSS is split by entry.
      cssCodeSplit: true,
      // Vite keeps lib output readable; both settings make it shipping size.
      minify: true,
      lib: {
        entry: { index: 'src/index.ts', react: 'src/react/index.ts', styles: 'site/index.css' },
        formats: ['es'],
      },
      rollupOptions: { external: /^react/, output: { minify: true } },
    },
  })) as unknown as { output: Output[] }[];

  const css = output.filter((file) => file.fileName.endsWith('.css')).map((file) => file.source);
  const js = output.map((file) => file.code ?? '');
  return {
    // The class entry's exports, less the theme and its three layers.
    components: output.find((file) => file.name === 'index')!.exports!.filter((name) => !['t', 'tint', 'dark', 'light'].includes(name)).length,
    css: gzipSync(css.join('')).length,
    js: gzipSync(js.join('')).length,
  };
}
