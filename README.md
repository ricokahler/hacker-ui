# HackerUI

A design system that blends in and looks good, because its brand is no brand.

**Site:** https://hacker-ui.netlify.app/ · **Flair:** https://hacker-ui.netlify.app/flair/ · **Siblings:** [color2k](https://color2k.com), [Flair on GitHub](https://github.com/ricokahler/flair)

HackerUI styles native HTML elements. Every component is a [Flair](https://hacker-ui.netlify.app/flair/) recipe: a function that returns a class string, or a map of class strings for a component with parts, so the same names work in plain markup, any framework, and the typed React entry. Behavior comes from the platform: `<dialog>` for modals and drawers, popovers for menus, native inputs and validation for forms.

It is quiet and monochrome until you give it an accent. Pass any color and every accent shade follows it, readable in light and dark.

```tsx
import { button, field, textInput } from 'hacker-ui';

const f = field();
<div class={f.root}>
  <label class={f.label} for="email">Email</label>
  <input id="email" class={textInput()} type="email" required aria-invalid="true" aria-describedby="email-error" />
  <p id="email-error" class={f.error}>Enter an email like ada@example.com.</p>
</div>
<button class={button({ variant: 'filled' })}>Invite</button>
```

```tsx
import { Button, Field, TextInput } from 'hacker-ui/react';

<Field label="Email" error={error}>
  <TextInput type="email" required />
</Field>
<Button variant="filled" color="tomato">Invite</Button>
```

## What it covers

20 components, 43 parts, 10 variants. Each has one name in classes, React and docs. [llms.txt](llms.txt) lists every one with its options and an example.

| Job | Components |
| --- | --- |
| Actions and links | `button`, `anchor`, `menu` |
| Input and validation | `field` (label, hint, error), `textInput`, `textArea`, `select`, `checkbox` (and switch), `radio`, `segmented` |
| Feedback, loading, empty | `alert`, `progress`, `emptyState`, `tooltip` |
| Navigation and data | `navList`, `list`, `table`, `chip` |
| Overlays | `modal`, `drawer` |

State is never a variant: the blocks read `:user-invalid`, `aria-invalid`, `aria-current`, `:checked` and the rest from the element.

## Trade-offs

- **Setup.** Flair 1.0 is not on npm. HackerUI and Flair are built from a pinned Flair commit, which needs Rust for WebAssembly. The site serves tarballs of both, built from that commit.
- **Peers.** `flair` is a peer. `react` 19+ is optional; nothing needs it.
- **Accessibility.** HackerUI gives each job the right native element, a visible focus ring, touch-sized targets, and text that stays readable under any tint in both schemes. Your app still owns labels, error wording, focus after its own transitions, and what its live regions say. React `Field` wires ids and descriptions; in plain markup you write them.

## Use

Neither package is on npm. Install the tarballs:

```sh
pnpm add https://hacker-ui.netlify.app/hacker-ui.tgz https://hacker-ui.netlify.app/flair/flair.tgz
```

Set up Flair for your build tool (its plugin, such as `flair/vite`, and `@import "flair";` in your CSS entry), then name HackerUI as a library in your `package.json`, so your Flair build compiles HackerUI's blocks with your own into one stylesheet:

```json
{ "flair": { "libs": ["hacker-ui"] } }
```

HackerUI's styles come before yours, so a class you pass to a component wins. `scripts/verify-install.sh` does exactly this in a new app and checks it in a browser.

## Develop

```sh
scripts/setup-flair.sh   # builds Flair at the pinned commit in .flair; needs Rust
pnpm install
pnpm dev                 # the site
pnpm check               # flair check: tokens, raw colors, contrast
pnpm build               # the package and the site
pnpm test                # package tests in Node, site tests in Chromium (CHROME_PATH picks it)
pnpm shots               # screenshots into shots/
scripts/build-site.sh    # what Netlify runs: both sites and both tarballs
```

`PROGRESS.md` records what changed, why, and what is still open.

MIT licensed.
