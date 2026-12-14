import { parse, titleOf, type Block } from './markdown';

// The docs in docs/, read at build time. A missing file is simply not
// shown: the glob finds nothing and the build goes on.
const files = import.meta.glob<string>('../docs/**/*.md', { query: '?raw', import: 'default', eager: true });

export type Doc = { id: string; title: string; path: string; blocks: Block[] };

function load(file: string, id: string): Doc | undefined {
  const blocks = parse(files[file]);
  const title = titleOf(blocks);
  return title ? { id, title, path: file.replace(/^\.\.\//, ''), blocks } : undefined;
}

export const getStarted = '../docs/get-started.md' in files ? load('../docs/get-started.md', 'get-started') : undefined;

/** docs/guides/NN-slug.md, in the order of their numbers. */
export const guides: Doc[] = Object.keys(files)
  .map((file) => ({ file, match: /\/guides\/(\d+)-([\w-]+)\.md$/.exec(file) }))
  .filter(({ match }) => match)
  .sort((a, b) => Number(a.match![1]) - Number(b.match![1]))
  .map(({ file, match }) => load(file, `guide-${match![2]}`))
  .filter((doc): doc is Doc => doc !== undefined);
