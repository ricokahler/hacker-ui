// Writes screenshots of the built site into shots/ for review.
import { mkdir, rm } from 'node:fs/promises';
import type { Page } from 'puppeteer-core';
import { bench, clickButton, openSite, sectionIds, setTint, type Scheme } from './browser.ts';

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

/** The workbench after a commit, a duplicate and an error: the states the flow is for. */
async function workbench(page: Page) {
  await page.type(bench('name'), 'Ada Lovelace');
  await page.type(bench('email'), 'ada@example.com');
  await clickButton(page, 'Invite', '[data-bench-form]');
  await page.waitForSelector('#workbench [data-status="saved"]');
  await page.type(bench('email'), 'ada@example.com');
  await clickButton(page, 'Invite', '[data-bench-form]');
  await page.waitForSelector(`${bench('email')}[aria-invalid="true"]`);
  await page.mouse.move(0, 0);
}

for (const scheme of schemes) {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    const page = await site.page(width, height, scheme);
    await page.screenshot({ path: path(`top-${width}-${scheme}`) });
    await page.screenshot({ path: path(`page-${width}-${scheme}`), fullPage: true });
    await workbench(page);
    const section = (await page.$('#workbench'))!;
    await section.screenshot({ path: path(`workbench-${width}-${scheme}`) });
    await page.close();
  }

  const empty = await site.page(1440, 900, scheme);
  await (await empty.$('#workbench'))!.screenshot({ path: path(`workbench-empty-1440-${scheme}`) });
  await empty.close();

  const phone = await site.page(390, 844, scheme);
  await phone.click('button[aria-label="Menu"]');
  await phone.waitForSelector('dialog[open]');
  await phone.screenshot({ path: path(`menu-390-${scheme}`) });
  await phone.close();

  const page = await site.page(1440, 900, scheme);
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
    for (const width of [390, 1440]) {
      const tinted = await site.page(width, 900, scheme);
      await setTint(tinted, color);
      await tinted.screenshot({ path: path(`top-${width}-${scheme}-${name}`) });
      await tinted.close();
    }
  }
}

await site.close();
