# Get started

Install two tarballs, point Flair at HackerUI, and put a working form on the screen, in plain markup or React.

## Install

Neither HackerUI 1.0 nor Flair 1.0 is on npm yet; the `hacker-ui` package on npm is the old 0.x. The site serves both packages as tarballs, built from the same source as the site you are reading:

```sh
pnpm add https://hacker-ui.netlify.app/hacker-ui.tgz https://hacker-ui.netlify.app/flair/flair.tgz
```

`react` 19 or later is optional. You only need it for `hacker-ui/react`.

## Point Flair at HackerUI

HackerUI ships Flair style blocks, not a stylesheet. Your app's Flair build compiles them together with your own blocks into one static stylesheet. It takes three steps.

1. Name `hacker-ui` as a Flair library in your app's `package.json`:

```json
{
  "flair": {
    "libs": ["hacker-ui"]
  }
}
```

2. Add Flair's plugin to your build. For Vite:

```ts
import flair from 'flair/vite';

export default {
  plugins: [flair()],
};
```

For Next.js, use `withFlair` from `flair/next`.

3. Put `@import "flair";` in one CSS file your app imports. The compiled stylesheet goes there.

HackerUI's styles come before yours, so a class you add to a component wins without extra specificity. `scripts/verify-install.sh` runs exactly these steps in a new app and checks the result in a browser.

## First screen

Here is the same form in both paths: a field with a hint and an error, and a filled button. Every component is a function. `button({ variant: 'filled' })` returns a class string, and `field()` returns one class string per part: `root`, `label`, `hint`, `error`.

### React

`Field` gives its control an id, connects the label, and wires `aria-describedby`, `aria-invalid` and `aria-errormessage` from `hint` and `error`:

```tsx
import { useState } from 'react';
import { Button, Field, TextInput } from 'hacker-ui/react';

export function CreateProject() {
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError(name.trim() ? undefined : 'Enter a project name.');
      }}
    >
      <Field label="Project name" hint="Lowercase letters and dashes." error={error}>
        <TextInput required value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Button type="submit" variant="filled">Create project</Button>
    </form>
  );
}
```

### Plain markup

The class names are the same. In plain markup you write the ids and ARIA attributes yourself:

```ts
import { button, field, textInput } from 'hacker-ui';

const f = field();

const form = document.querySelector('form')!;

form.innerHTML = `
  <div class="${f.root}">
    <label class="${f.label}" for="name">Project name</label>
    <input class="${textInput()}" id="name" required aria-describedby="name-hint">
    <p class="${f.hint}" id="name-hint">Lowercase letters and dashes.</p>
    <p class="${f.error}" id="name-error">Enter a project name.</p>
  </div>
  <button class="${button({ variant: 'filled' })}" type="submit">Create project</button>
`;
```

The error part stays hidden until the input is invalid: after the browser's own validation fails (`:user-invalid`), or once you set `aria-invalid="true"`. When your script finds the error, also add `name-error` to `aria-describedby` and set `aria-errormessage="name-error"`, and remove them once it is fixed: a hidden element named by `aria-describedby` is still read. On submit, move focus to the first invalid field so its error is read out.

## Tint and scheme

HackerUI is monochrome until you give it an accent. Every accent shade derives from one token, so one color changes all of them, and text stays readable in light and dark.

```tsx
import { button, t, tint } from 'hacker-ui';
import { Button } from 'hacker-ui/react';

// React: any component takes a color.
<Button variant="filled" color="tomato">Save</Button>
<Button variant="filled" color={t.color.danger}>Delete</Button>

// Plain markup: the tint class and the --tint variable, on one control or a whole subtree.
<section className={tint} style={{ '--tint': 'tomato' }}>
  <button className={button({ variant: 'filled' })}>Save</button>
</section>
```

The page follows the system color scheme. To force one on `<html>` or on any element, add the `dark` or `light` class from `hacker-ui`. Each class also paints that element's background and text.

## Trade-offs

- **Setup.** Flair 1.0 is built from a pinned source commit, which needs Rust for WebAssembly. The tarballs spare you that. The commit is pinned in `scripts/setup-flair.sh`.
- **Peers.** `flair` is a required peer and `react` is optional.
- **Browsers.** The theme uses `light-dark()`, relative colors and `color-mix()`. The site targets Chrome 123, Firefox 128 and Safari 18. `field-sizing` and anchor positioning are progressive: without them, a textarea is resizable and a menu opens centered.
- **Accessibility.** HackerUI gives each job its native element, focus rings, 44px touch targets on touch screens, and contrast that holds under any tint. Your app still owns accessible names, error wording, focus after its own transitions, and what its live regions announce.

## Build from source

To work on HackerUI itself, or to build Flair yourself:

```sh
git clone https://github.com/ricokahler/hacker-ui.git
cd hacker-ui
scripts/setup-flair.sh   # Flair at the pinned commit, in .flair
pnpm install
pnpm dev                 # the site
pnpm check               # flair check: tokens, raw colors, contrast
pnpm build               # the package and the site; the tests use both
pnpm test                # package tests in Node, site tests in Chromium
scripts/build-site.sh    # what Netlify runs: both sites and both tarballs
```

If rustup cannot add the WebAssembly target, `scripts/setup-flair.sh` unpacks one into its own sysroot.

## Where to go next

- [Tokens and theme](./guides/01-tokens-and-theme.md): the one token source, accent derivation, layers.
- [Recipes, parts, and variants](./guides/02-recipes-parts-and-variants.md): `recipe`, `slotRecipe` and the variant contract.
- [State and validation](./guides/03-state-and-validation.md): native and ARIA states, `Field` wiring, focus.
- [Feedback, loading, and empty states](./guides/04-feedback-loading-and-empty.md): `alert`, `progress`, `emptyState`.
- [Selection and navigation](./guides/05-selection-and-navigation.md): `segmented`, `navList`, `menu`, `list`, `table`.
- [Composing a flow](./guides/06-composing-a-flow.md): the workbench flow and its edge cases.
- [For agents](./guides/07-for-agents.md): `llms.txt`, recipe metadata, `flair check`.
