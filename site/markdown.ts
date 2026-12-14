// A small Markdown parser for the docs in docs/: headings, paragraphs,
// lists, fenced code, pipe tables and a few inline marks. It returns a tree
// the site renders with its own components (Markdown.tsx), so no HTML from
// a document ever reaches the page as markup. No dependencies, so Node can
// test it directly.

export type Inline =
  | { type: 'text'; text: string }
  | { type: 'code'; text: string }
  | { type: 'strong' | 'em'; children: Inline[] }
  | { type: 'link'; href: string; children: Inline[] };

export type Block =
  | { type: 'heading'; level: 1 | 2 | 3; id: string; text: string; children: Inline[] }
  | { type: 'paragraph'; children: Inline[] }
  | { type: 'list'; ordered: boolean; start: number; items: Inline[][] }
  | { type: 'code'; lang: string; text: string }
  | { type: 'table'; head: Inline[][]; rows: Inline[][][] };

/** A heading's anchor: lowercase words joined by dashes. */
export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

const inlinePattern = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|\*([^*\s][^*]*?)\*/;

export function parseInline(source: string): Inline[] {
  const out: Inline[] = [];
  let rest = source;
  while (rest) {
    const match = inlinePattern.exec(rest);
    if (!match) {
      out.push({ type: 'text', text: rest });
      break;
    }
    if (match.index > 0) out.push({ type: 'text', text: rest.slice(0, match.index) });
    const [whole, code, linkText, href, strong, em] = match;
    if (code !== undefined) out.push({ type: 'code', text: code });
    else if (linkText !== undefined) out.push({ type: 'link', href, children: parseInline(linkText) });
    else if (strong !== undefined) out.push({ type: 'strong', children: parseInline(strong) });
    else out.push({ type: 'em', children: parseInline(em) });
    rest = rest.slice(match.index + whole.length);
  }
  return out;
}

/** The plain text of inline content, for ids and titles. */
export const plain = (nodes: Inline[]): string =>
  nodes.map((node) => ('children' in node ? plain(node.children) : node.text)).join('');

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => parseInline(cell.trim().replace(/\\\|/g, '|')));

const fence = /^(\s*)(`{3,}|~{3,})\s*([\w+-]*)/;
const heading = /^(#{1,3})\s+(.*?)\s*#*\s*$/;
const bullet = /^\s*[-*+]\s+(.*)$/;
const numbered = /^\s*(\d+)[.)]\s+(.*)$/;
const divider = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

export function parse(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  const used = new Map<string, number>();
  const unique = (id: string) => {
    const count = used.get(id) ?? 0;
    used.set(id, count + 1);
    return count ? `${id}-${count}` : id;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    const open = fence.exec(line);
    if (open) {
      const [, indent, marker, lang] = open;
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(marker)) {
        body.push(lines[i].startsWith(indent) ? lines[i].slice(indent.length) : lines[i]);
        i++;
      }
      i++; // the closing fence, or the end
      blocks.push({ type: 'code', lang, text: body.join('\n') });
      continue;
    }

    const head = heading.exec(line);
    if (head) {
      const children = parseInline(head[2]);
      const text = plain(children);
      blocks.push({ type: 'heading', level: head[1].length as 1 | 2 | 3, id: unique(slug(text)), text, children });
      i++;
      continue;
    }

    if (line.includes('|') && i + 1 < lines.length && divider.test(lines[i + 1])) {
      const head = cells(line);
      const rows: Inline[][][] = [];
      i += 2;
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(cells(lines[i++]));
      blocks.push({ type: 'table', head, rows });
      continue;
    }

    const item = bullet.exec(line) ?? numbered.exec(line);
    if (item) {
      const ordered = !bullet.test(line);
      const start = ordered ? Number(numbered.exec(line)![1]) : 1;
      const items: string[] = [];
      while (i < lines.length && lines[i].trim()) {
        const next = ordered ? numbered.exec(lines[i]) : bullet.exec(lines[i]);
        if (next) items.push(ordered ? next[2] : next[1]);
        else if (/^\s+\S/.test(lines[i]) && items.length) items[items.length - 1] += ` ${lines[i].trim()}`;
        else break;
        i++;
      }
      blocks.push({ type: 'list', ordered, start, items: items.map(parseInline) });
      continue;
    }

    const text: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !fence.test(lines[i]) &&
      !heading.test(lines[i]) &&
      !bullet.test(lines[i]) &&
      !numbered.test(lines[i])
    ) {
      text.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'paragraph', children: parseInline(text.join(' ')) });
  }
  return blocks;
}

/** A doc's title: its first `# ` heading. */
export function titleOf(blocks: Block[]) {
  const first = blocks.find((block) => block.type === 'heading' && block.level === 1);
  return first?.type === 'heading' ? first.text : undefined;
}

const SITE = 'https://hacker-ui.netlify.app/';
const REPO = 'https://github.com/ricokahler/hacker-ui/blob/master/';

/**
 * Where a link in a doc goes on this page. Links between docs become
 * anchors to their sections; other relative links go to the repository;
 * the site's own absolute URL becomes a path. Anything else that is not
 * http(s) or mailto is dropped.
 */
export function resolveHref(href: string, docPath: string) {
  if (href.startsWith('#')) return href;
  if (href.startsWith(SITE)) return `/${href.slice(SITE.length)}`;
  if (/^(https?:|mailto:)/i.test(href)) return href;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return undefined;
  const [path, hash] = href.split('#');
  const resolved = new URL(path, `https://x/${docPath}`).pathname.slice(1);
  const doc = /^docs\/(?:guides\/\d+-)?([\w-]+)\.md$/.exec(resolved);
  if (doc) {
    const section = resolved.includes('/guides/') ? `guide-${doc[1]}` : doc[1];
    return hash ? `#${section}-${hash}` : `#${section}`;
  }
  if (resolved === 'llms.txt') return '/llms.txt';
  return `${REPO}${resolved}${hash ? `#${hash}` : ''}`;
}
