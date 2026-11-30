// Writes screenshots of the built site into shots/ for review.
import { mkdir, rm } from 'node:fs/promises';
import type { Page } from 'puppeteer-core';
import { openSite, sectionIds, setTint, type Scheme } from './browser.ts';

const dir = new URL('../shots/', import.meta.url);
await rm(dir, { recursive: true, force: true });
await mkdir(dir);
const path = (name: string) => new URL(`${name}.png`, dir).pathname;

const site = await openSite();
const schemes: Scheme[] = ['light', 'dark'];

// Open what only shows on interaction, so the crop shows it too.
const reveal: Record<string, (page: Page) => Promise<unknown>> = {
  menu: (page) => page.click('#menu [popovertarget]'),
  tooltip: (page) => page.hover('#tooltip [data-demo] button'),
};

for (const scheme of schemes) {
  for (const [width, height] of [
    [390, 844],
    [1280, 800],
  ]) {
    const page = await site.page(width, height, scheme);
    await page.screenshot({ path: path(`page-${width}-${scheme}`), fullPage: true });
    await page.close();
  }

  const page = await site.page(1280, 800, scheme);
  for (const id of await sectionIds(page)) {
    const section = (await page.$(`#${id}`))!;
    await section.scrollIntoView();
    await reveal[id]?.(page);
    await section.screenshot({ path: path(`section-${id}-${scheme}`) });
    await page.mouse.move(0, 0);
    await page.keyboard.press('Escape');
  }

  for (const id of ['modal', 'drawer']) {
    await page.click(`#${id} [data-demo] button`);
    await page.screenshot({ path: path(`open-${id}-${scheme}`) });
    await page.keyboard.press('Escape');
  }
  await page.close();

  for (const [name, color] of [
    ['tomato', 'tomato'],
    ['yellow', '#ffff00'],
  ]) {
    const tinted = await site.page(1280, 800, scheme);
    await setTint(tinted, color);
    await tinted.screenshot({ path: path(`page-1280-${scheme}-${name}`), fullPage: true });
    await tinted.close();
  }
}

await site.close();
