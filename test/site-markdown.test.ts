import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parse, parseInline, resolveHref, slug, titleOf } from '../site/markdown.ts';

test('headings get ids, and the first # heading is the title', () => {
  const blocks = parse('# Get started\n\n## Set up Flair\n\n### `t.color` tokens\n\n## Set up Flair');
  assert.equal(titleOf(blocks), 'Get started');
  assert.deepEqual(
    blocks.map((block) => block.type === 'heading' && [block.level, block.id]),
    [
      [1, 'get-started'],
      [2, 'set-up-flair'],
      [3, 't-color-tokens'],
      [2, 'set-up-flair-1'],
    ],
  );
});

test('paragraphs join their lines; lists keep their items and their start', () => {
  const blocks = parse('One line\nand the next.\n\n- a\n- b\n  continued\n\n3. three\n4. four');
  assert.deepEqual(blocks[0], { type: 'paragraph', children: [{ type: 'text', text: 'One line and the next.' }] });
  assert.deepEqual(blocks[1], {
    type: 'list',
    ordered: false,
    start: 1,
    items: [[{ type: 'text', text: 'a' }], [{ type: 'text', text: 'b continued' }]],
  });
  assert.equal(blocks[2].type === 'list' && blocks[2].ordered && blocks[2].start, 3);
});

test('fenced code keeps its language and its text exactly', () => {
  const blocks = parse('```tsx\nconst a = `x`;\n\n  <Button />\n```\nafter');
  assert.deepEqual(blocks[0], { type: 'code', lang: 'tsx', text: 'const a = `x`;\n\n  <Button />' });
  assert.equal(blocks[1].type, 'paragraph');
});

test('an unclosed fence runs to the end instead of failing', () => {
  assert.deepEqual(parse('```sh\npnpm build'), [{ type: 'code', lang: 'sh', text: 'pnpm build' }]);
});

test('pipe tables, with inline marks in cells and escaped pipes', () => {
  const [table] = parse('| Job | Primitive |\n| --- | :-: |\n| Feedback | `alert` |\n| A \\| B | **bold** |');
  assert.equal(table.type, 'table');
  if (table.type !== 'table') return;
  assert.equal(table.head.length, 2);
  assert.deepEqual(table.rows[0][1], [{ type: 'code', text: 'alert' }]);
  assert.deepEqual(table.rows[1][0], [{ type: 'text', text: 'A | B' }]);
  assert.deepEqual(table.rows[1][1], [{ type: 'strong', children: [{ type: 'text', text: 'bold' }] }]);
});

test('inline code, links, bold and italic', () => {
  assert.deepEqual(parseInline('Use `button()` with **care**, *see* [the guide](guides/01-tokens.md).'), [
    { type: 'text', text: 'Use ' },
    { type: 'code', text: 'button()' },
    { type: 'text', text: ' with ' },
    { type: 'strong', children: [{ type: 'text', text: 'care' }] },
    { type: 'text', text: ', ' },
    { type: 'em', children: [{ type: 'text', text: 'see' }] },
    { type: 'text', text: ' ' },
    { type: 'link', href: 'guides/01-tokens.md', children: [{ type: 'text', text: 'the guide' }] },
    { type: 'text', text: '.' },
  ]);
  // Markup in a doc stays text.
  assert.deepEqual(parseInline('<script>x</script>'), [{ type: 'text', text: '<script>x</script>' }]);
  // A lone asterisk is not emphasis.
  assert.deepEqual(parseInline('2 * 3 = 6'), [{ type: 'text', text: '2 * 3 = 6' }]);
});

test('slugs are lowercase words joined by dashes', () => {
  assert.equal(slug('State & validation: `aria-invalid`'), 'state-validation-aria-invalid');
});

test('links between docs become anchors; other relative links go to the repository; other schemes are dropped', () => {
  const doc = 'docs/guides/02-recipes.md';
  assert.equal(resolveHref('01-tokens.md', doc), '#guide-tokens');
  assert.equal(resolveHref('03-state.md#errors', doc), '#guide-state-errors');
  assert.equal(resolveHref('../get-started.md', doc), '#get-started');
  assert.equal(resolveHref('../../src/button.ts', doc), 'https://github.com/ricokahler/hacker-ui/blob/master/src/button.ts');
  assert.equal(resolveHref('../../llms.txt', doc), '/llms.txt');
  assert.equal(resolveHref('https://hacker-ui.netlify.app/flair/', doc), '/flair/');
  assert.equal(resolveHref('https://color2k.com', doc), 'https://color2k.com');
  assert.equal(resolveHref('#parts', doc), '#parts');
  assert.equal(resolveHref('javascript:alert(1)', doc), undefined);
});
