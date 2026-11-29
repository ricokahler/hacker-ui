import assert from 'node:assert/strict';
import { after, describe, test } from 'node:test';
import { measureText } from './contrast.ts';
import { openSite, sectionIds, setTint, type Scheme } from './browser.ts';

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

  test('the page makes no request to another origin', async () => {
    const page = await site.page(1280, 800, 'light');
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.reload({ waitUntil: 'networkidle0' });
    assert.deepEqual(
      requests.filter((url) => !url.startsWith(site.url) && !url.startsWith('data:')),
      [],
    );
    await page.close();
  });
});

describe('text on buttons, chips and links is readable under any tint', () => {
  for (const scheme of schemes) {
    test(scheme, async () => {
      const page = await site.page(1280, 800, scheme);
      const failures = [];
      for (const tint of tints) {
        await setTint(page, tint);
        const measured = await page.evaluate(measureText, ':is(#button, #chip, #anchor) [data-demo] *');
        assert.ok(measured.length > 20, 'too few elements measured');
        failures.push(...measured.filter(({ ratio }) => ratio < 4.5).map((result) => ({ tint, ...result })));
      }
      assert.deepEqual(failures, []);
      await page.close();
    });
  }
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
