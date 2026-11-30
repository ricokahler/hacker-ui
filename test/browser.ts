import puppeteer, { type CDPSession, type Page } from 'puppeteer-core';
import { preview } from 'vite';

export type Scheme = 'light' | 'dark';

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
    async page(width: number, height: number, scheme: Scheme) {
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      page.once('close', () => void context.close());
      await page.setViewport({ width, height });
      await page.emulateMediaFeatures([
        { name: 'prefers-color-scheme', value: scheme },
        { name: 'prefers-reduced-motion', value: 'reduce' },
      ]);
      await page.goto(url, { waitUntil: 'networkidle0' });
      return page;
    },
    async close() {
      await browser.close();
      await server.close();
    },
  };
}

/** Gives the whole page one run-time accent, the way the site's accent picker does. */
export const setTint = (page: Page, color: string) =>
  page.evaluate((color) => {
    document.documentElement.classList.add('hui-tint');
    document.documentElement.style.setProperty('--tint', color);
  }, color);

/** The ids of the component sections, in page order. */
export const sectionIds = (page: Page) =>
  page.$$eval('main > section[data-component]', (sections) => sections.map((section) => section.id));

/** Forces pseudo-classes such as :hover and :active on every match, as DevTools does. */
export async function forceStates(client: CDPSession, selector: string, states: string[]) {
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await client.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector });
  for (const nodeId of nodeIds) await client.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: states });
}

/** Clicks the first button whose text is exactly `text`. */
export const clickButton = (page: Page, text: string) =>
  page.$$eval('button', (buttons, text) => buttons.find((button) => button.textContent === text)!.click(), text);
