import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { after, describe, test } from 'node:test';
import type { Page } from 'puppeteer-core';
import { measureText } from './contrast.ts';
import {
  bench,
  clickButton,
  clickLabel,
  forceStates,
  openSite,
  paper,
  retype,
  sectionIds,
  setTint,
  type Scheme,
} from './browser.ts';

const site = await openSite();
after(() => site.close());

const schemes: Scheme[] = ['light', 'dark'];

// The colors a user is most likely to break readability with.
const tints = ['#ffff00', '#fafafa', '#0a0a0a', '#808080', 'tomato', '#1e3a8a', '#00ffff', '#7c3aed', '#00a36c'];

/** Every key this site keeps in localStorage. */
const savedKeys = (page: Page) =>
  page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('hacker-ui:')).sort());

const statusOf = (page: Page) =>
  page.evaluate(() => {
    const alert = document.querySelector<HTMLElement>('#workbench [data-status]');
    return alert && { kind: alert.dataset.status, role: alert.getAttribute('role'), focused: document.activeElement === alert };
  });

/** A control's error, as a screen reader finds it: through aria-describedby. */
const errorOf = (page: Page, selector: string) =>
  page.$eval(selector, (control) => {
    const described = (control.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    return {
      invalid: control.getAttribute('aria-invalid') === 'true',
      described: described.map((element) => element!.textContent).join(' | '),
      errormessage: control.getAttribute('aria-errormessage') && document.getElementById(control.getAttribute('aria-errormessage')!)?.textContent,
    };
  });

describe('every primitive renders', () => {
  for (const scheme of schemes) {
    for (const width of [320, 390, 1280, 1440]) {
      test(`${scheme} at ${width}px`, async () => {
        const page = await site.page(width, 844, scheme);
        const ids = await sectionIds(page);
        assert.equal(ids.length, 21);
        for (const id of ids) {
          const size = await page.$eval(`#${id} [data-demo]`, (demo) => demo.getBoundingClientRect().height);
          assert.ok(size > 40, `${id} has an empty demo`);
        }
        assert.ok(await page.$('#workbench [data-bench-form]'), 'no workbench');
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.equal(overflow, 0, 'the page scrolls sideways');
        const background = await page.$eval('body', (body) => getComputedStyle(body).backgroundColor);
        assert.equal(background, paper[scheme]);
        await page.close();
      });
    }
  }

  test('the page loads without errors or requests to another origin', async () => {
    const page = await site.page(1280, 800, 'light');
    const requests: string[] = [];
    const errors: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.reload({ waitUntil: 'networkidle0' });
    assert.deepEqual(errors, []);
    assert.deepEqual(
      requests.filter((url) => !url.startsWith(site.url) && !url.startsWith('data:')),
      [],
    );
    // Compiled: the stylesheet is a file, and Flair's runtime is not on the page.
    const sheets = await page.evaluate(() => ({
      linked: document.querySelectorAll('link[rel="stylesheet"]').length,
      runtime: document.querySelectorAll('style[data-flair]').length,
    }));
    assert.deepEqual(sheets, { linked: 1, runtime: 0 });
    // The display face is served from this site.
    assert.ok(requests.some((url) => url === `${site.url}fonts/anton.woff2`), 'Anton was not loaded');
    await page.close();
  });

  test('links point at the live site and its siblings, never hacker-ui.com, and no install command is shown', async () => {
    const page = await site.page(1280, 800, 'light');
    const facts = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      og: document.querySelector('meta[property="og:url"]')?.getAttribute('content'),
      hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')!),
      text: document.body.innerText,
    }));
    assert.equal(facts.canonical, 'https://hacker-ui.netlify.app/');
    assert.equal(facts.og, 'https://hacker-ui.netlify.app/');
    assert.deepEqual(facts.hrefs.filter((href) => href.includes('hacker-ui.com')), []);
    for (const sibling of ['https://hacker-ui.netlify.app/flair/', 'https://color2k.com', 'https://github.com/ricokahler/flair']) {
      assert.ok(facts.hrefs.includes(sibling), `no link to ${sibling}`);
    }
    assert.doesNotMatch(facts.text, /npm (install|i) hacker-ui/);
    await page.close();
  });

  test('the docs in docs/ render as sections, when they exist', { skip: !existsSync('docs/get-started.md') }, async () => {
    const page = await site.page(1280, 800, 'light');
    const docs = await page.$$eval('main [data-doc]', (sections) =>
      sections.map((section) => ({ id: section.id, title: section.querySelector('h2')!.textContent, blocks: section.querySelectorAll('p, li, pre, table').length })),
    );
    assert.equal(docs[0].id, 'get-started');
    for (const doc of docs) assert.ok(doc.blocks > 2, `${doc.id} rendered almost nothing`);
    const linked = await page.$$eval('nav[aria-label="Site"] a', (links) => links.map((link) => link.getAttribute('href')));
    for (const doc of docs) assert.ok(linked.includes(`#${doc.id}`), `the menu misses ${doc.id}`);
    await page.close();
  });
});

describe('text on buttons, chips and links is readable under any tint', () => {
  const measured = ':is(#button, #chip, #anchor) [data-demo] *';
  const states = [[], ['hover'], ['hover', 'active']];

  for (const scheme of schemes) {
    for (const state of states) {
      test(`${scheme}, ${state.at(-1) ?? 'at rest'}`, async () => {
        const page = await site.page(1280, 800, scheme);
        await forceStates(await page.createCDPSession(), ':is(#button, #chip, #anchor) [data-demo] :is(button, a)', state);
        const failures = [];
        for (const tint of tints) {
          await setTint(page, tint);
          const results = await page.evaluate(measureText, measured);
          assert.ok(results.length > 20, 'too few elements measured');
          failures.push(...results.filter(({ ratio }) => ratio < 4.5).map((result) => ({ tint, ...result })));
        }
        assert.deepEqual(failures, []);
        await page.close();
      });
    }
  }
});

describe('layers combine in any nesting', () => {
  for (const [name, color, rgb] of [
    ['tomato', 'tomato', 'rgb(255, 99, 71)'],
    ['yellow', '#ffff00', 'rgb(255, 255, 0)'],
  ]) {
    test(`a ${name} tint and the dark scheme`, async () => {
      const page = await site.page(1280, 800, 'light');
      // The real class strings: a filled button's, and `dark` as the scheme switch applies it.
      const filled = await page.$eval('#button [data-demo] button', (button) => button.className);
      await page.click('input[name="scheme"][value="dark"]');
      await page.waitForFunction(() => document.documentElement.classList.contains('hui-dark'));
      const dark = await page.evaluate(() =>
        [...document.documentElement.classList].filter((name) => name !== 'site-paper' && name !== 'hui-tint').join(' '),
      );
      await page.click('input[name="scheme"][value="system"]');
      await page.waitForFunction(() => !document.documentElement.classList.contains('hui-dark'));

      const tinted = `class="hui-tint" style="--tint: ${color}"`;
      const cases = {
        'tint outside, dark inside': `<div ${tinted}><div class="${dark}" data-panel><button class="${filled}">Save</button><p>Text</p></div></div>`,
        'dark outside, tint inside': `<div class="${dark}" data-panel><div ${tinted}><button class="${filled}">Save</button><p>Text</p></div></div>`,
        'both on one element': `<div class="${dark} hui-tint" style="--tint: ${color}" data-panel><button class="${filled}">Save</button><p>Text</p></div>`,
      };
      for (const [nesting, html] of Object.entries(cases)) {
        await page.evaluate((html) => {
          document.querySelector('[data-nesting]')?.remove();
          document.body.insertAdjacentHTML('afterbegin', `<div data-nesting>${html}</div>`);
        }, html);
        const colors = await page.evaluate(() => ({
          button: getComputedStyle(document.querySelector('[data-nesting] button')!).backgroundColor,
          panel: getComputedStyle(document.querySelector('[data-panel]')!).backgroundColor,
        }));
        // The site's paper layer is on <html>, so a dark panel is the site's dark paper.
        assert.deepEqual(colors, { button: rgb, panel: paper.dark }, nesting);
        const low = (await page.evaluate(measureText, '[data-nesting] *')).filter(({ ratio }) => ratio < 4.5);
        assert.deepEqual(low, [], nesting);
      }
      await page.close();
    });
  }
});

describe('saved prefs', () => {
  test('the site remembers the scheme and the tint, before first paint', async () => {
    const page = await site.page(1280, 800, 'light');
    await page.click('input[name="scheme"][value="dark"]');
    await page.click('button[aria-label="Tomato"]');
    await page.waitForFunction(() => document.documentElement.classList.contains('hui-tint'));
    // Record <html> as it is when <body> starts, before any module has run.
    await page.evaluateOnNewDocument(() => {
      new MutationObserver((_, observer) => {
        if (!document.body) return;
        Object.assign(window, { early: document.documentElement.outerHTML.slice(0, 200) });
        observer.disconnect();
      }).observe(document, { childList: true, subtree: true });
    });
    await page.reload({ waitUntil: 'networkidle0' });
    const early = await page.evaluate(() => (window as unknown as { early: string }).early);
    assert.match(early, /class="site-paper hui-dark hui-tint" style="--tint: tomato;"/);
    const after = await page.evaluate(() => ({
      background: getComputedStyle(document.body).backgroundColor,
      scheme: document.querySelector<HTMLInputElement>('input[name="scheme"]:checked')?.value,
      tomato: document.querySelector('button[aria-label="Tomato"]')!.getAttribute('aria-pressed'),
    }));
    assert.deepEqual(after, { background: paper.dark, scheme: 'dark', tomato: 'true' });
    await page.close();
  });

  const malformed = {
    'not JSON': '{"scheme": "dark",',
    'a string': '"dark"',
    'an array': '["dark", "tomato"]',
    'unknown values': '{"scheme":"purple","tint":42,"size":"xl","emphasis":"loud","striped":"yes"}',
    'a tint that fetches': '{"scheme":"dark","tint":"url(https://example.com/x)"}',
    'a tint that is a variable': '{"tint":"var(--color-danger)"}',
    'a tint that is too long': JSON.stringify({ tint: `#${'f'.repeat(80)}` }),
  };

  for (const [name, value] of Object.entries(malformed)) {
    test(`malformed saved prefs (${name}) fall back to the defaults`, async () => {
      const page = await site.page(1280, 800, 'light');
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(String(error)));
      await page.evaluate((value) => localStorage.setItem('hacker-ui:prefs:v2', value), value);
      await page.reload({ waitUntil: 'networkidle0' });
      const state = await page.evaluate(() => ({
        dark: document.documentElement.classList.contains('hui-dark'),
        tint: document.documentElement.classList.contains('hui-tint') || document.documentElement.style.getPropertyValue('--tint') !== '',
        scheme: document.querySelector<HTMLInputElement>('input[name="scheme"]:checked')?.value,
        ink: document.querySelector('button[aria-label="Ink"]')!.getAttribute('aria-pressed'),
        size: document.querySelector<HTMLInputElement>('input[name="bench-size"]:checked')?.value,
      }));
      assert.deepEqual(state, { dark: name.includes('fetches') ? true : false, tint: false, scheme: name.includes('fetches') ? 'dark' : 'system', ink: 'true', size: 'md' });
      assert.deepEqual(errors, []);
      await page.close();
    });
  }

  test('prefs saved under an older key are ignored', async () => {
    const page = await site.page(1280, 800, 'light');
    await page.evaluate(() => localStorage.setItem('hacker-ui:theme', JSON.stringify({ scheme: 'dark', accent: 'tomato' })));
    await page.reload({ waitUntil: 'networkidle0' });
    assert.equal(await page.evaluate(() => document.documentElement.className), 'site-paper');
    await page.close();
  });

  test('storage that throws leaves a working page', async () => {
    const page = await site.page(1280, 800, 'light');
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Blocked', 'SecurityError');
        },
      });
    });
    await page.reload({ waitUntil: 'networkidle0' });
    await page.click('input[name="scheme"][value="dark"]');
    await page.type(bench('name'), 'Ada');
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('hui-dark')), true);
    assert.deepEqual(errors, []);
    await page.close();
  });
});

describe('hero', () => {
  test('the strip beside UI tints the page', async () => {
    const page = await site.page(390, 844, 'light');
    await page.click('[data-nav]#top button[aria-label="Jade"]');
    const state = await page.evaluate(() => ({
      tint: document.documentElement.style.getPropertyValue('--tint'),
      pressed: [...document.querySelectorAll('button[aria-label="Jade"]')].map((button) => button.getAttribute('aria-pressed')),
    }));
    assert.deepEqual(state, { tint: '#00a36c', pressed: ['true', 'true'] });
    await page.close();
  });

  test('the specimen deploys, previews, cancels and checks its input, all locally', async () => {
    const page = await site.page(1440, 900, 'light');
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    const phase = () => page.$eval('[data-specimen] [data-phase]', (chip) => chip.getAttribute('data-phase'));

    await clickButton(page, 'Deploy', '[data-specimen]');
    assert.equal(await phase(), 'building');
    await page.waitForSelector('[data-specimen] [data-hero-status="live"]');
    assert.equal(await page.$eval('[data-specimen] progress', (bar) => (bar as HTMLProgressElement).value), 100);
    assert.match(await page.$eval('[data-specimen] [data-hero-status]', (alert) => alert.textContent!), /main is live/);

    await clickButton(page, 'Preview', '[data-specimen]');
    assert.equal(await phase(), 'preview');

    await clickButton(page, 'Deploy', '[data-specimen]');
    await page.waitForFunction(() => (document.querySelector('[data-specimen] progress') as HTMLProgressElement).value >= 20);
    await clickButton(page, 'Cancel', '[data-specimen]');
    assert.equal(await phase(), 'cancelled');
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Deploy');
    assert.match(await page.$eval('[data-specimen] [data-hero-status]', (alert) => alert.textContent!), /Stopped at \d+%/);

    await retype(page, '[data-specimen] [name="branch"]', 'no spaces allowed');
    await clickButton(page, 'Deploy', '[data-specimen]');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('name')), 'branch');
    assert.match((await errorOf(page, '[data-specimen] [name="branch"]')).errormessage!, /Name a branch/);
    await retype(page, '[data-specimen] [name="branch"]', 'feat/hero');
    assert.equal((await errorOf(page, '[data-specimen] [name="branch"]')).invalid, false);

    assert.deepEqual(requests.filter((url) => !url.startsWith(site.url)), []);
    await page.close();
  });
});

describe('workbench', () => {
  test('invalid, fixed, committed, duplicate, failed: errors are tied to fields and focus follows', async () => {
    const page = await site.page(1440, 900, 'light');
    const requests: { url: string; type: string }[] = [];
    page.on('request', (request) => requests.push({ url: request.url(), type: request.resourceType() }));

    // Empty state before the first record.
    const empty = await page.$eval('#workbench', (bench) => ({
      title: [...bench.querySelectorAll('h4')].map((h) => h.textContent).includes('No invites yet'),
      table: !!bench.querySelector('[data-invites]'),
    }));
    assert.deepEqual(empty, { title: true, table: false });

    // Invalid: both required fields, focus on the first.
    await clickButton(page, 'Invite', '[data-bench-form]');
    await page.waitForSelector(`${bench('name')}[aria-invalid="true"]`);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('name')), 'name');
    const nameError = await errorOf(page, bench('name'));
    assert.deepEqual(nameError, {
      invalid: true,
      described: 'As it appears on their account. | Enter their name.',
      errormessage: 'Enter their name.',
    });
    assert.equal((await errorOf(page, bench('email'))).errormessage, 'Enter their email address.');

    // Fixing a field clears its error; the other stays.
    await page.type(bench('name'), 'Ada Lovelace');
    assert.deepEqual(await errorOf(page, bench('name')), {
      invalid: false,
      described: 'As it appears on their account.',
      errormessage: null,
    });
    assert.equal((await errorOf(page, bench('email'))).invalid, true);

    // Commit: a success alert takes focus and the record shows.
    await page.type(bench('email'), 'ada@example.com');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#workbench [data-status="saved"]');
    assert.deepEqual(await statusOf(page), { kind: 'saved', role: 'status', focused: true });
    const rows = await page.$$eval('#workbench [data-invites] tbody tr', (rows) => rows.map((row) => row.textContent));
    assert.equal(rows.length, 1);
    assert.match(rows[0]!, /Ada Lovelace.*ada@example\.com.*Editor/);
    assert.equal(await page.$eval(bench('name'), (input) => (input as HTMLInputElement).value), '');

    // Duplicate: a conflict on the email field.
    await page.type(bench('name'), 'Ada Again');
    await page.type(bench('email'), ' ADA@example.com ');
    await clickButton(page, 'Invite', '[data-bench-form]');
    await page.waitForSelector(`${bench('email')}[aria-invalid="true"]`);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('name')), 'email');
    assert.match((await errorOf(page, bench('email'))).errormessage!, /already invited/);

    // A simulated failure: a danger alert, and the input is kept.
    await retype(page, bench('email'), 'grace@example.com');
    await clickLabel(page, 'Fail the next save', '#workbench');
    await clickButton(page, 'Invite', '[data-bench-form]');
    await page.waitForSelector('#workbench [data-status="failed"]');
    assert.deepEqual(await statusOf(page), { kind: 'failed', role: 'alert', focused: true });
    const kept = await page.$eval('[data-bench-form]', (form) => Object.fromEntries(new FormData(form as HTMLFormElement)));
    assert.equal(kept.name, 'Ada Again');
    assert.equal(kept.email, 'grace@example.com');
    assert.equal(await page.$$eval('#workbench [data-invites] tbody tr', (rows) => rows.length), 1);

    // Nothing left the page.
    assert.deepEqual(
      requests.filter(({ url, type }) => !url.startsWith(site.url) || type === 'fetch' || type === 'xhr'),
      [],
    );
    await page.close();
  });

  test('a reload mid-edit restores the draft', async () => {
    const page = await site.page(390, 844, 'dark');
    await page.type(bench('name'), 'Grace Hopper');
    await page.type(bench('note'), 'Half written');
    await page.click('[data-bench-form] input[name="role"][value="admin"]');
    await page.reload({ waitUntil: 'networkidle0' });
    const draft = await page.$eval('[data-bench-form]', (form) => Object.fromEntries(new FormData(form as HTMLFormElement)));
    assert.deepEqual(
      { name: draft.name, note: draft.note, role: draft.role },
      { name: 'Grace Hopper', note: 'Half written', role: 'admin' },
    );
    assert.equal((await statusOf(page))?.kind, 'restored');
    await page.close();
  });

  test('reset clears the prefs, the draft and the invites', async () => {
    const page = await site.page(1440, 900, 'light');
    await page.click('input[name="scheme"][value="dark"]');
    await page.click('button[aria-label="Cobalt"]');
    await page.type(bench('name'), 'Ada');
    await page.type(bench('email'), 'ada@example.com');
    await clickButton(page, 'Invite', '[data-bench-form]');
    await page.waitForSelector('#workbench [data-status="saved"]');
    await page.type(bench('name'), 'Draft');
    assert.deepEqual(await savedKeys(page), ['hacker-ui:draft:v1', 'hacker-ui:invites:v1', 'hacker-ui:prefs:v2']);

    await clickButton(page, 'Reset local data', '#workbench');
    await page.waitForSelector('dialog[open]');
    await clickButton(page, 'Reset', 'dialog[open]');
    await page.waitForSelector('#workbench [data-status="reset"]');
    assert.deepEqual(await savedKeys(page), []);
    assert.deepEqual(await statusOf(page), { kind: 'reset', role: 'status', focused: true });
    const state = await page.evaluate(() => ({
      html: document.documentElement.className,
      name: document.querySelector<HTMLInputElement>('[data-bench-form] [name="name"]')!.value,
      table: !!document.querySelector('#workbench [data-invites]'),
    }));
    assert.deepEqual(state, { html: 'site-paper', name: '', table: false });
    await page.reload({ waitUntil: 'networkidle0' });
    assert.equal(await page.evaluate(() => document.documentElement.className), 'site-paper');
    await page.close();
  });

  test('the copied source is the source of the form on screen', async () => {
    const page = await site.page(1440, 900, 'light');
    await page.click('input[name="bench-size"][value="sm"]');
    await page.click('input[name="bench-emphasis"][value="ghost"]');
    await clickButton(page, 'Invite', '[data-bench-form]'); // errors are part of what is on screen
    await page.waitForSelector(`${bench('name')}[aria-invalid="true"]`);
    await page.evaluate(() => {
      Object.defineProperty(navigator.clipboard, 'writeText', {
        value: async (text: string) => Object.assign(window, { copied: text }),
      });
    });

    const copy = async () => {
      await page.$eval('#workbench [data-code] button', (button) => (button as HTMLButtonElement).click());
      await page.waitForFunction(() => 'copied' in window);
      const result = await page.evaluate(() => ({
        copied: (window as unknown as { copied: string }).copied,
        shown: document.querySelector('#workbench [data-code] pre')!.textContent,
      }));
      await page.evaluate(() => delete (window as unknown as { copied?: string }).copied);
      return result;
    };

    // Class strings: every element with a class, in order, is the same element on screen.
    const classes = await copy();
    assert.equal(classes.copied, classes.shown);
    assert.match(classes.copied, /^import \{ [^}]+ \} from 'hacker-ui';/);
    const source: { tag: string; expression: string }[] = [];
    for (const match of classes.copied.matchAll(/<(\w+)\b[^>]*?\sclass=\{/g)) {
      let depth = 1;
      let end = match.index + match[0].length;
      while (depth) depth += { '{': 1, '}': -1 }[classes.copied[end++]] ?? 0;
      source.push({ tag: match[1], expression: classes.copied.slice(match.index + match[0].length, end - 1) });
    }
    const rendered = await page.$$eval('[data-bench-form] [class]', (elements) =>
      elements.map((element) => ({ tag: element.tagName.toLowerCase(), className: element.className })),
    );
    assert.deepEqual(
      rendered.map(({ tag }) => tag),
      source.map(({ tag }) => tag),
    );
    const byExpression = new Map<string, string>();
    const byClass = new Map<string, string>();
    source.forEach(({ expression }, index) => {
      const { className } = rendered[index];
      assert.equal(byExpression.get(expression) ?? className, className, `${expression} renders two ways`);
      assert.equal(byClass.get(className) ?? expression, expression, `${expression} and ${byClass.get(className)} render alike`);
      byExpression.set(expression, className);
      byClass.set(className, expression);
    });
    assert.ok(source.some(({ expression }) => expression === "textInput({ size: 'sm' })"));
    assert.ok(source.some(({ expression }) => expression === "button({ variant: 'ghost', size: 'sm' })"));
    assert.ok(source.some(({ expression }) => expression === 'field().error'));

    // React: the same form, the same imports.
    await page.click('input[name="bench-view"][value="react"]');
    const react = await copy();
    assert.equal(react.copied, react.shown);
    assert.match(react.copied, /from 'hacker-ui\/react';/);
    assert.match(react.copied, /<TextInput name="name" required autoComplete="off" size="sm" \/>/);
    assert.match(react.copied, /<Button type="submit" variant="ghost" size="sm">/);
    assert.match(react.copied, /<Field label="Name" hint="As it appears on their account." error="Enter their name.">/);
    await page.close();
  });
});

describe('keyboard', () => {
  test('the skip link is the first stop and moves focus to the content', async () => {
    for (const width of [390, 1440]) {
      const page = await site.page(width, 844, 'light');
      await page.keyboard.press('Tab');
      const link = await page.evaluate(() => {
        const element = document.activeElement as HTMLAnchorElement;
        const box = element.getBoundingClientRect();
        return { href: element.getAttribute('href'), text: element.textContent, visible: box.top >= 0 && box.bottom <= innerHeight };
      });
      assert.deepEqual(link, { href: '#main', text: 'Skip to content', visible: true });
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'main');
      await page.close();
    }
  });

  test('Tab reaches every control and shows the focus ring', async () => {
    const page = await site.page(1280, 800, 'light');
    const controls = await page.$$eval(':is(button, a[href], input, select, textarea):not(:disabled)', (elements) =>
      elements
        .filter((element) => element.checkVisibility())
        .map((element, index) => {
          element.setAttribute('data-control', String(index));
          const radio = element instanceof HTMLInputElement && element.type === 'radio';
          return radio ? `radio:${element.name}` : String(index);
        }),
    );
    const workbench = await page.$$eval('#workbench [data-control]', (elements) =>
      elements.map((element) =>
        element instanceof HTMLInputElement && element.type === 'radio' ? `radio:${element.name}` : element.getAttribute('data-control')!,
      ),
    );
    assert.ok(workbench.length > 15, 'the workbench has too few controls');
    const reached = new Set<string>();
    const rings: string[] = [];
    // Scrollable code blocks are tab stops too, so allow for them.
    for (let presses = 0; presses < controls.length + 80; presses++) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const element = document.activeElement!;
        const style = getComputedStyle(element);
        const ring = element.matches(':focus-visible') && style.outlineStyle === 'solid' && style.outlineWidth === '2px';
        const radio = element instanceof HTMLInputElement && element.type === 'radio';
        return { id: radio ? `radio:${element.name}` : element.getAttribute('data-control'), ring, html: element.outerHTML.slice(0, 80) };
      });
      if (!focused.id) continue;
      reached.add(focused.id);
      if (!focused.ring) rings.push(focused.html);
    }
    assert.deepEqual(
      workbench.filter((id) => !reached.has(id)),
      [],
      'workbench controls Tab never reached',
    );
    assert.deepEqual(
      controls.filter((id) => !reached.has(id)),
      [],
      'controls Tab never reached',
    );
    assert.deepEqual(rings, [], 'focused without a 2px ring');
    await page.close();
  });

  for (const id of ['modal', 'drawer']) {
    test(`the ${id} opens, closes on Escape and returns focus`, async () => {
      const page = await site.page(1280, 800, 'light');
      await page.focus(`#${id} [data-demo] button`);
      await page.keyboard.press('Enter');
      const open = await page.evaluate(() => {
        const dialog = document.querySelector('dialog[open]');
        return { modal: dialog?.matches(':modal'), focusInside: dialog?.contains(document.activeElement) };
      });
      assert.deepEqual(open, { modal: true, focusInside: true });
      await page.keyboard.press('Escape');
      const closed = await page.evaluate(
        (id) => ({
          open: document.querySelectorAll('dialog[open]').length,
          focusBack: document.activeElement === document.querySelector(`#${id} [data-demo] button`),
        }),
        id,
      );
      assert.deepEqual(closed, { open: 0, focusBack: true });
      await page.close();
    });
  }

  test('the menu opens anchored to its button and Tab moves through its items', async () => {
    for (const width of [390, 1280]) {
      const page = await site.page(width, 800, 'light');
      await page.focus('#menu [popovertarget]');
      await page.keyboard.press('Enter');
      const place = await page.evaluate(() => {
        const button = document.querySelector('#menu [popovertarget]')!.getBoundingClientRect();
        const list = document.querySelector(':popover-open')!.getBoundingClientRect();
        return { gap: Math.round(list.top - button.bottom), left: Math.round(list.left - button.left) };
      });
      assert.deepEqual(place, { gap: 4, left: 0 });
      await page.keyboard.press('Tab');
      const item = await page.evaluate(() => document.activeElement!.closest(':popover-open') !== null);
      assert.ok(item, 'Tab did not move into the menu');
      await page.keyboard.press('Escape');
      assert.equal(await page.$(':popover-open'), null);
      await page.close();
    }
  });
});

describe('navigation', () => {
  test('the rail marks the section in view with aria-current', async () => {
    const page = await site.page(1440, 900, 'light');
    await page.evaluate(() => document.getElementById('table')!.scrollIntoView());
    await page.waitForFunction(() => document.querySelector('aside a[href="#table"]')?.getAttribute('aria-current') === 'location');
    const current = await page.$$eval('aside [aria-current]', (links) => links.map((link) => link.getAttribute('href')));
    assert.deepEqual(current, ['#table']);
    await page.close();
  });

  test('on a phone the menu is a sheet; a link closes it and focuses its section', async () => {
    const page = await site.page(390, 844, 'light');
    assert.equal(await page.$eval('aside', (aside) => aside.checkVisibility()), false);
    await page.click('button[aria-label="Menu"]');
    await page.waitForSelector('dialog[open] nav[aria-label="Site"]');
    await page.$$eval('dialog[open] a', (links) => links.find((link) => link.getAttribute('href') === '#table')!.click());
    await page.waitForFunction(() => document.activeElement?.id === 'table-title');
    const state = await page.evaluate(() => ({
      open: document.querySelectorAll('dialog[open]').length,
      hash: location.hash,
      top: Math.round(document.getElementById('table')!.getBoundingClientRect().top),
    }));
    assert.equal(state.open, 0);
    assert.equal(state.hash, '#table');
    assert.ok(state.top >= 0 && state.top < 200, `the section is at ${state.top}px`);
    await page.close();
  });
});
