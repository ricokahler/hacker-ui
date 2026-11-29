import puppeteer, { type Page } from 'puppeteer-core';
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
    async page(width: number, height: number, scheme: Scheme) {
      const page = await browser.newPage();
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
