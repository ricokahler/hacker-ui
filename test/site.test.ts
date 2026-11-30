import assert from 'node:assert/strict';
import { after, describe, test } from 'node:test';
import { measureText } from './contrast.ts';
import { clickButton, forceStates, openSite, sectionIds, setTint, type Scheme } from './browser.ts';

const site = await openSite();
after(() => site.close());

const schemes: Scheme[] = ['light', 'dark'];

// The colors a user is most likely to break readability with.
const tints = ['#ffff00', '#fafafa', '#0a0a0a', '#808080', 'tomato', '#1e3a8a', '#00ffff', '#7c3aed', '#00a36c'];

describe('every component renders', () => {
  for (const scheme of schemes) {
    for (const width of [390, 1280]) {
      test(`${scheme} at ${width}px`, async () => {
        const page = await site.page(width, 844, scheme);
        const ids = await sectionIds(page);
        assert.equal(ids.length, 16);
        for (const id of ids) {
          const size = await page.$eval(`#${id} [data-demo]`, (demo) => demo.getBoundingClientRect().height);
          assert.ok(size > 40, `${id} has an empty demo`);
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.equal(overflow, 0, 'the page scrolls sideways');
        const background = await page.$eval('body', (body) => getComputedStyle(body).backgroundColor);
        assert.equal(background, scheme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(18, 18, 20)');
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
      await clickButton(page, 'Dark');
      await page.waitForFunction(() => document.documentElement.classList.contains('hui-dark'));
      const dark = await page.evaluate(() => document.documentElement.className);
      await clickButton(page, 'System');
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
        assert.deepEqual(colors, { button: rgb, panel: 'rgb(18, 18, 20)' }, nesting);
        const low = (await page.evaluate(measureText, '[data-nesting] *')).filter(({ ratio }) => ratio < 4.5);
        assert.deepEqual(low, [], nesting);
      }
      await page.close();
    });
  }
});

test('the site remembers the scheme and the accent, before first paint', async () => {
  const page = await site.page(1280, 800, 'light');
  await clickButton(page, 'Dark');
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
  assert.match(early, /class="hui-dark hui-tint" style="--tint: tomato;"/);
  const after = await page.evaluate(() => ({
    background: getComputedStyle(document.body).backgroundColor,
    dark: document.querySelector('button[aria-pressed="true"]:not([aria-label])')?.textContent,
    tomato: document.querySelector('button[aria-label="Tomato"]')!.getAttribute('aria-pressed'),
  }));
  assert.deepEqual(after, { background: 'rgb(18, 18, 20)', dark: 'Dark', tomato: 'true' });
  await page.close();
});

describe('keyboard', () => {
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
    const reached = new Set<string>();
    const rings: string[] = [];
    for (let presses = 0; presses < controls.length + 10; presses++) {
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
