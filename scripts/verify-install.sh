#!/bin/sh
# Installs the two tarballs into a new app, the way Get Started says to, and
# builds it with Flair's Vite plugin: HackerUI's classes must reach the
# app's one stylesheet, from plain markup and from React. Needs the npm
# registry for vite and react. Usage: scripts/verify-install.sh [site/dist]
set -eu
here=$(cd "$(dirname "$0")/.." && pwd)
out=$(cd "${1:-$here/site/dist}" && pwd)
app=$(mktemp -d "${TMPDIR:-/tmp}/hacker-ui-install-XXXXXX")
[ -n "${KEEP:-}" ] || trap 'rm -rf "$app"' EXIT
cd "$app"

cat >package.json <<JSON
{
  "name": "install-check",
  "private": true,
  "type": "module",
  "flair": { "libs": ["hacker-ui"] },
  "dependencies": {
    "flair": "file:$out/flair/flair.tgz",
    "hacker-ui": "file:$out/hacker-ui.tgz",
    "puppeteer-core": "25.19.0",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "vite": "8.4.0"
  }
}
JSON
cat >vite.config.js <<'JS'
import flair from 'flair/vite';
export default { plugins: [flair()], build: { cssTarget: ['chrome123', 'firefox128', 'safari18'] } };
JS
cat >index.html <<'HTML'
<!doctype html>
<div id="plain"></div>
<div id="react"></div>
<script type="module" src="./main.js"></script>
HTML
printf '@import "flair";\n' >index.css
cat >main.js <<'JS'
import './index.css';
import { button, field, textInput } from 'hacker-ui';
import { Button, Field, TextInput } from 'hacker-ui/react';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const f = field();
document.querySelector('#plain').innerHTML = `
  <div class="${f.root}"><label class="${f.label}" for="e">Email</label>
  <input id="e" class="${textInput()}"><button class="${button({ variant: 'filled' })}">Save</button></div>`;
document.querySelector('#react').innerHTML = renderToStaticMarkup(
  h(Field, { label: 'Email', hint: 'Work address' }, h(TextInput, { type: 'email' })),
) + renderToStaticMarkup(h(Button, { variant: 'filled' }, 'Save'));
export const classes = [button({ variant: 'filled' }), f.root, textInput()];
JS

npm install --silent --no-audit --no-fund >/dev/null
npx vite build --logLevel error
# In a browser: every class on the rendered markup, plain and React, has a
# rule in the one compiled stylesheet, and the filled button is painted.
cat >check.mjs <<'JS'
import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
const server = await preview({ logLevel: 'silent', preview: { port: 0 } });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));
await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle0' });
const result = await page.evaluate(() => {
  const styled = new Set();
  const visit = (rules) => {
    for (const rule of rules) {
      for (const [, name] of (rule.selectorText ?? '').matchAll(/\.([\w-]+)/g)) styled.add(name);
      if (rule.cssRules) visit(rule.cssRules);
    }
  };
  for (const sheet of document.styleSheets) visit(sheet.cssRules);
  const used = [...document.querySelectorAll('#plain [class], #react [class]')].flatMap((el) => [...el.classList]);
  const buttons = [...document.querySelectorAll('button')].map((b) => getComputedStyle(b).backgroundColor);
  return {
    used: used.length,
    unstyled: used.filter((name) => !styled.has(name)),
    buttons,
    runtime: document.querySelectorAll('style[data-flair]').length,
    described: document.querySelector('#react input')?.getAttribute('aria-describedby'),
  };
});
await browser.close();
await server.close();
const fail = (why) => { console.error('verify-install:', why, JSON.stringify(result)); process.exit(1); };
if (errors.length) fail(`page errors ${errors}`);
if (result.used < 6 || result.unstyled.length) fail('classes without a rule');
if (result.buttons.some((color) => color === 'rgba(0, 0, 0, 0)')) fail('a filled button is not painted');
if (result.runtime) fail("Flair's runtime is on the page");
if (!result.described) fail('Field did not describe its control');
console.log(`verify-install: ${result.used} classes from plain markup and React, all styled by one compiled stylesheet`);
JS
node check.mjs
