// The package as an app gets it: the built dist, in Node, with no browser.
// `pnpm build` first. The site's browser tests cover how it looks.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Recipe } from 'flair';
import * as ui from '../dist/index.js';
import * as react from '../dist/react/index.js';

const notComponents = new Set(['t', 'tint', 'dark', 'light']);
const components = Object.entries(ui).filter(([name]) => !notComponents.has(name)) as [string, Recipe<{}>][];

describe('the vocabulary', () => {
  test('every component is a recipe or a slot recipe that lists its options', () => {
    for (const [name, component] of components) {
      assert.equal(typeof component, 'function', `${name} is not a recipe`);
      assert.ok(component.variantKeys, `${name} has no variantKeys`);
      assert.ok(component.defaultVariants, `${name} has no defaultVariants`);
      const out = component();
      if ('slots' in component) {
        assert.deepEqual(Object.keys(out), [...(component.slots as string[])], `${name} returns its slots`);
        for (const slot of component.slots as string[]) assert.ok((out as any)[slot], `${name}.${slot} has no class`);
      } else {
        assert.equal(typeof out, 'string', `${name} returns a class string`);
        assert.ok(out, `${name} returns no class`);
      }
    }
  });

  test('llms.txt states the counts the package has', () => {
    const parts = components.reduce((sum, [, c]) => sum + ('slots' in c ? (c.slots as string[]).length : 1), 0);
    const axes = components.reduce((sum, [, c]) => sum + Object.keys(c.variantKeys).length, 0);
    const options = components.reduce(
      (sum, [, c]) => sum + Object.values(c.variantKeys as Record<string, string[]>).reduce((n, keys) => n + keys.length, 0),
      0,
    );
    const counts = `1 theme, 3 layers, ${components.length} components, ${parts} parts, ${axes} variants with ${options} options`;
    assert.match(readFileSync(new URL('../llms.txt', import.meta.url), 'utf8'), new RegExp(counts), `llms.txt should say: ${counts}`);
  });

  test('a variant changes the classes; defaults fill what a call leaves out; className comes last', () => {
    assert.equal(ui.button(), ui.button({ variant: 'outlined', size: 'md', icon: false }));
    assert.notEqual(ui.button({ variant: 'filled' }), ui.button());
    assert.notEqual(ui.button({ size: 'lg' }), ui.button());
    assert.ok(ui.button({ className: 'mine' }).endsWith(' mine'));
    assert.notEqual(ui.alert({ tone: 'danger' }).root, ui.alert().root);
    assert.equal(ui.alert({ tone: 'danger' }).title, ui.alert().title, 'tone only changes the root');
    assert.notEqual(ui.segmented({ size: 'sm' }).option, ui.segmented().option);
    assert.equal(ui.segmented({ size: 'sm' }).root, ui.segmented().root);
  });
});

const Field = react.Field as (props: Partial<react.FieldProps> & Record<string, unknown>) => ReturnType<typeof h>;

const render = (element: ReturnType<typeof h>) => {
  const html = renderToStaticMarkup(element);
  // A tiny attribute reader is enough for the markup these components make.
  const attrs = (tag: string) => {
    const match = html.match(new RegExp(`<${tag}\\b([^>]*)>`));
    assert.ok(match, `no <${tag}> in ${html}`);
    return Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]));
  };
  return { html, attrs };
};

describe('React wires what plain markup writes by hand', () => {
  test('Field labels its control and describes it with the hint', () => {
    const { attrs, html } = render(h(Field, { label: 'Email', hint: 'Work address' }, h(react.TextInput, { type: 'email' })));
    const input = attrs('input');
    assert.equal(attrs('label').for, input.id);
    const hint = html.match(/<p id="([^"]+)"[^>]*>Work address/)!;
    assert.equal(input['aria-describedby'], hint[1]);
    assert.equal(input['aria-invalid'], undefined);
    assert.doesNotMatch(html, /-error/);
  });

  test('an error makes the control invalid and joins its description', () => {
    const { attrs } = render(
      h(Field, { label: 'Email', hint: 'Work address', error: 'Enter an email' }, h(react.TextInput, { 'aria-describedby': 'mine' })),
    );
    const input = attrs('input');
    assert.equal(input['aria-invalid'], 'true');
    const ids = input['aria-describedby'].split(' ');
    assert.equal(ids.length, 3);
    assert.ok(ids[1].endsWith('-error'));
    assert.equal(ids[2], 'mine', "the control's own description is kept");
    assert.equal(input['aria-errormessage'], ids[1]);
  });

  test("a control's own id is kept and the label follows it", () => {
    const { attrs } = render(h(Field, { label: 'Email' }, h(react.TextInput, { id: 'email' })));
    assert.equal(attrs('input').id, 'email');
    assert.equal(attrs('label').for, 'email');
  });

  test('a control nested in a custom component keeps its id and is still named by the label', () => {
    const WorkEmail = () => h(react.TextInput, { id: 'work-email' });
    const { attrs } = render(h(Field, { label: 'Email' }, h(WorkEmail)));
    assert.equal(attrs('input').id, 'work-email', 'href="#work-email" still works');
    assert.equal(attrs('input')['aria-labelledby'], attrs('label').id);
  });

  test('Select, TextArea and Switch take the field wiring too', () => {
    for (const control of [react.Select, react.TextArea, react.Switch] as const) {
      const { html } = render(h(Field, { label: 'L', error: 'E' }, h(control as any, {})));
      assert.match(html, /aria-invalid="true"/);
      assert.match(html, /aria-errormessage="[^"]+-error"/);
    }
  });

  test('Segmented is a radio group with one name and the chosen value checked', () => {
    const { html, attrs } = render(
      h(react.Segmented, { 'aria-label': 'Role', value: 'editor', onValueChange() {} }, [
        h(react.Segmented.Option, { key: 'v', value: 'viewer', children: 'Viewer' }),
        h(react.Segmented.Option, { key: 'e', value: 'editor', children: 'Editor' }),
      ]),
    );
    assert.equal(attrs('div').role, 'radiogroup');
    const names = [...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(names).size, 1);
    assert.match(html, /checked="" value="editor"/);
    assert.doesNotMatch(html, /checked="" value="viewer"/);
  });

  test('NavList marks the current link and nothing else', () => {
    const { html } = render(
      h(react.NavList, { 'aria-label': 'Docs' }, h(react.NavList.List, null, [
        h(react.NavList.Link, { key: 'a', href: '#a', current: 'location' }, 'A'),
        h(react.NavList.Link, { key: 'b', href: '#b' }, 'B'),
      ])),
    );
    assert.equal(html.match(/aria-current/g)?.length, 1);
    assert.match(html, /<a aria-current="location"[^>]*href="#a"/);
  });

  test('Alert speaks up for danger only', () => {
    assert.match(render(h(react.Alert, { tone: 'danger' }, 'x')).html, /role="alert"/);
    assert.match(render(h(react.Alert, { tone: 'success' }, 'x')).html, /role="status"/);
    assert.match(render(h(react.Alert, {}, 'x')).html, /role="status"/);
  });

  test('a color prop tints the component and keeps the caller style', () => {
    const { attrs } = render(h(react.Button, { color: 'tomato', style: { margin: 1 }, className: 'mine' }));
    const button = attrs('button');
    assert.ok(button.class.split(' ').includes(ui.tint));
    assert.ok(button.class.endsWith(' mine'));
    assert.match(button.style, /margin:1px/);
    assert.match(button.style, /--tint:tomato/);
  });
});
