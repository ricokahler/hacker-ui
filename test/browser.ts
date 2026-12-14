import puppeteer, { type CDPSession, type Page } from 'puppeteer-core';
import { preview } from 'vite';

export type Scheme = 'light' | 'dark';

async function setUp(page: Page, width: number, height: number, scheme: Scheme) {
  await page.setViewport({ width, height });
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: scheme },
    { name: 'prefers-reduced-motion', value: 'reduce' },
  ]);
}

/** Serves the built site (`pnpm build` first) and opens Chromium. CHROME_PATH picks the binary. */
export async function openSite() {
  const server = await preview({ logLevel: 'silent', preview: { port: 0 } });
  const url = server.resolvedUrls!.local[0];
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium',
    args: ['--no-sandbox'],
  });

  return {
    url,
    /** A page in its own browser context, so saved settings never leak between pages. */
    async page(width: number, height: number, scheme: Scheme, path = '') {
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      page.once('close', () => void context.close());
      await setUp(page, width, height, scheme);
      await page.goto(url + path, { waitUntil: 'networkidle0' });
      return page;
    },
    /** A second tab beside `page`: the same browser context, so the same storage. */
    async tab(page: Page, width: number, height: number, scheme: Scheme) {
      const tab = await page.browserContext().newPage();
      await setUp(tab, width, height, scheme);
      await tab.goto(url, { waitUntil: 'networkidle0' });
      return tab;
    },
    async close() {
      await browser.close();
      await server.close();
    },
  };
}

/** The site's paper (site/theme.ts), as the browser computes it. */
export const paper = { light: 'rgb(246, 241, 230)', dark: 'rgb(20, 18, 14)' };

/** Gives the whole page one run-time accent, the way the site's tint presets do. */
export const setTint = (page: Page, color: string) =>
  page.evaluate((color) => {
    document.documentElement.classList.add('hui-tint');
    document.documentElement.style.setProperty('--tint', color);
  }, color);

/** The ids of the reference sections, in page order. */
export const sectionIds = (page: Page) =>
  page.$$eval('main section[data-component]', (sections) => sections.map((section) => section.id));

/** Forces pseudo-classes such as :hover and :active on every match, as DevTools does. */
export async function forceStates(client: CDPSession, selector: string, states: string[]) {
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await client.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector });
  for (const nodeId of nodeIds) await client.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: states });
}

/** Clicks the first button under `scope` whose text is exactly `text`. */
export const clickButton = (page: Page, text: string, scope = 'body') =>
  page.$$eval(
    `${scope} button`,
    (buttons, text) => {
      const button = buttons.find((button) => button.textContent!.trim() === text);
      if (!button) throw new Error(`No button "${text}"`);
      button.click();
    },
    text,
  );

/** Clicks the control inside the first label under `scope` whose text includes `text`. */
export const clickLabel = (page: Page, text: string, scope = 'body') =>
  page.$$eval(
    `${scope} label`,
    (labels, text) => {
      const label = labels.find((label) => label.textContent!.includes(text));
      if (!label) throw new Error(`No label "${text}"`);
      label.querySelector('input')!.click();
    },
    text,
  );

/** The workbench form's controls, by name. */
export const bench = (name: string) => `[data-bench-form] [name="${name}"]`;

/** Replaces a text control's value the way a person does: select all, then type. */
export async function retype(page: Page, selector: string, text: string) {
  await page.click(selector, { count: 3 });
  await page.$eval(selector, (element) => (element as HTMLInputElement).select());
  await page.keyboard.press('Backspace');
  if (text) await page.type(selector, text);
}

/** What the focused element is: its name attribute, id, or the first words of its text. */
export const focused = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null;
    return element?.getAttribute('name') ?? element?.id ?? element?.textContent?.trim().slice(0, 40) ?? null;
  });
