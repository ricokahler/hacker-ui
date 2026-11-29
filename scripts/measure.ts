import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build, runnerImport, type AliasOptions, type InlineConfig } from 'vite';

export type Facts = { components: number; css: number; js: number };

const source = (path: string) => fileURLToPath(new URL(`../src/${path}`, import.meta.url));

/**
 * What the site says about the build: the number of components, and the
 * gzipped bytes of HackerUI's stylesheet and of the JavaScript it ships.
 */
export async function measure(alias: AliasOptions): Promise<Facts> {
  const config: InlineConfig = { configFile: false, logLevel: 'silent', resolve: { alias } };

  // Flair's runtime writes the stylesheet into text nodes of a <style>. A
  // stand-in document collects them: the same rules a browser gets.
  const sheet: { data: string }[] = [];
  const document = {
    head: { append() {} },
    createElement: () => ({ setAttribute() {}, appendChild: <T>(node: T) => node }),
    createTextNode: () => {
      const node = { data: '', appendData: (text: string) => void (node.data += text) };
      sheet.push(node);
      return node;
    },
  };
  Object.assign(globalThis, { document });
  await runnerImport(source('index.ts'), config);
  Reflect.deleteProperty(globalThis, 'document');

  // Behavior needs no JavaScript, so what ships is the React entry, minified,
  // without React itself and without the class strings it imports.
  const { module: react } = await runnerImport<object>(source('react/index.ts'), config);
  // The JSX transform follows NODE_ENV, which the Vite running this has set.
  const env = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const [bundle] = (await build({
    ...config,
    build: {
      write: false,
      // Vite keeps lib output readable; both settings make it shipping size.
      minify: true,
      lib: { entry: source('react/index.ts'), formats: ['es'] },
      rollupOptions: { external: [/^react/, /^\.\.\//], output: { minify: true } },
    },
  })) as { output: { code?: string }[] }[];
  process.env.NODE_ENV = env;
  const js = bundle.output.map((chunk) => chunk.code ?? '').join('');

  return {
    components: Object.keys(react).length,
    css: gzipSync(sheet.map((node) => node.data).join('')).length,
    js: gzipSync(js).length,
  };
}
