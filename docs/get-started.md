# Get started

HackerUI compiles static CSS onto native HTML elements through Flair and exposes the same class strings to plain markup and React.

## What HackerUI is

HackerUI ships Flair style blocks (`src/*.ts`) compiled into one static stylesheet by your app's build. Every control uses a native HTML element and platform behavior: `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, the popover API, `<progress>`, and `<nav>`.

There are two package entries (`package.json`):

- `hacker-ui` (`src/index.ts`): `recipe` and `slotRecipe` functions that return class strings or maps of part-to-class strings, plus the theme `t` and layers `tint`, `dark`, and `light`. Works with HTML, Astro, Svelte, Vue, Solid, or any template language.
- `hacker-ui/react` (`src/react/index.ts`): thin React 19 components that render the same native elements with the same class strings, add the `color` prop (`src/react/withClass.ts`), wire ids and ARIA attributes in `Field` (`src/react/Field.tsx`), manage `<dialog>` via `showModal()`/`close()` (`src/react/useDialog.ts`), and pass shared props through context in `Segmented` and `NavList`.

## Trade-offs

- **Setup cost.** Flair 1.0 is not on npm yet (npm only holds Flair 0.3). Building from source checks out Flair at a pinned commit (`e2ef7bde31e50cc90dde64890e4dd6fb5487ed18` in `scripts/setup-flair.sh`) and compiles its Rust compiler to WebAssembly (`wasm32-unknown-unknown`), which requires a Rust toolchain. The site also serves prebuilt tarballs built from that commit.
- **Peer cost.** `flair` (`^1.0.0-alpha.0`) is a required peer dependency; `react` (`>=19`) is an optional peer dependency (`package.json`).
- **Browser floor.** The theme uses `light-dark()`, `oklch(from ...)`, and `color-mix(in oklab, ...)` (`src/theme.ts`, `src/alert.ts`). The repository's build targets `chrome123`, `firefox128`, and `safari18` (`vite.config.ts`). Progressive features such as `field-sizing: content` (`src/textArea.ts`) and CSS anchor positioning (`src/menu.ts`) fall back cleanly.
- **Accessibility responsibility.** HackerUI ships `:focus-visible` rings (`src/theme.ts`), readable contrast under `light-dark()` and tints checked by `flair check`, 44px touch targets on coarse pointers (`src/target.ts`), and native semantics. Your app still owns accessible names (`aria-label` on icon buttons, `<nav>`, `<progress>`, `Chip.Remove`, and `<dialog>`), clear error wording, moving focus after state changes (such as focusing the first invalid field), and live-region timing.

## Install

There is no npm release of HackerUI 1.0 or Flair 1.0 yet (`package.json` is `1.0.0-alpha.0`; npm only has the legacy 0.x release).

### Install the tarballs

`scripts/build-site.sh` (run by `netlify.toml`) builds both sites and packs installable tarballs at `https://hacker-ui.netlify.app/hacker-ui.tgz` and `https://hacker-ui.netlify.app/flair/flair.tgz` (`scripts/verify-install.sh` tests installing both into a fresh Vite app). Install them with:

```sh
pnpm add https://hacker-ui.netlify.app/hacker-ui.tgz https://hacker-ui.netlify.app/flair/flair.tgz
```

### Build from source

Clone the repository and run `scripts/setup-flair.sh`, which clones Flair into `.flair`, checks out the pinned commit (`e2ef7bde31e50cc90dde64890e4dd6fb5487ed18`), builds the WebAssembly compiler, and builds `.flair/packages/flair`:

```sh
git clone https://github.com/ricokahler/hacker-ui.git
cd hacker-ui
scripts/setup-flair.sh
pnpm install
```

Repository scripts (`package.json`, `README.md`):

```sh
pnpm dev                  # local site
pnpm check                # flair check: tokens, raw colors, contrast
pnpm build                # package (tsc -p tsconfig.build.json) and site (vite build)
pnpm test                 # package tests in Node (test/library.test.ts) and browser tests
scripts/build-site.sh     # both sites (/ and /flair/) and both tarballs
scripts/verify-install.sh # installs both tarballs into a fresh Vite app and verifies in a browser
```

## Configure Flair in your app

HackerUI ships its Flair blocks uncompiled; your app compiles them together with its own blocks into one stylesheet. Three pieces wire it up (`README.md`, `.flair/packages/flair/llms.txt`):

1. Declare `hacker-ui` as a Flair library in your app's `package.json`:

```json
{
  "flair": {
    "libs": ["hacker-ui"]
  }
}
```

2. Add Flair's Vite plugin in `vite.config.ts` (for Next.js, use `withFlair` from `flair/next` per `.flair/packages/flair/llms.txt`):

```ts
import flair from 'flair/vite';

export default {
  plugins: [flair()],
};
```

3. Import Flair at the top of your app's first CSS entry file (`site/index.css`) with `@import "flair";`.

Flair orders library styles before app styles, so a class you pass to a HackerUI component overrides the component's own class without raising specificity. Without a build step, Flair injects the same rules into a `<style>` element at run time and the `@import "flair";` line is not needed (`.flair/packages/flair/llms.txt`).

## First screen: plain markup and React

Every component in `hacker-ui` is a `recipe` (returns a class string) or a `slotRecipe` (returns a map of part names to class strings). Here is the same form — a `Field` with a `TextInput` and a filled `Button` — in both paths.

### Plain markup with class strings

Call `field()`, `textInput()`, and `button({ variant: 'filled' })` from `hacker-ui` (`src/field.ts`, `src/textInput.ts`, `src/button.ts`). In plain markup you wire `for`, `id`, `aria-describedby`, `aria-errormessage`, and `aria-invalid` yourself:

```ts
import { button, field, textInput } from 'hacker-ui';

const f = field();
const inputClass = textInput();
const submitClass = button({ variant: 'filled' });
```

```html
<form novalidate>
  <div class="/* f.root */">
    <label for="project-name" class="/* f.label */">Project name</label>
    <input
      id="project-name"
      name="name"
      required
      aria-invalid="true"
      aria-describedby="project-name-hint project-name-error"
      aria-errormessage="project-name-error"
      class="/* inputClass */"
    />
    <p id="project-name-hint" class="/* f.hint */">Lowercase letters and dashes.</p>
    <p id="project-name-error" class="/* f.error */">Enter a project name.</p>
  </div>
  <button type="submit" class="/* submitClass */">Create project</button>
</form>
```

When you render `f.error` unconditionally in plain markup, `src/field.ts` hides it until a descendant matches `:user-invalid` or `[aria-invalid='true']`.

### React

Import `Field`, `TextInput`, and `Button` from `hacker-ui/react` (`src/react/Field.tsx`, `src/react/TextInput.tsx`, `src/react/Button.tsx`). `Field` generates ids with `useId()` and passes `id`, `aria-describedby`, `aria-invalid`, and `aria-errormessage` to its child control through `useField`:

```tsx
import { useState } from 'react';
import { Button, Field, TextInput } from 'hacker-ui/react';

export function CreateProjectForm() {
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(name.trim() ? undefined : 'Enter a project name.');
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <Field label="Project name" hint="Lowercase letters and dashes." error={error}>
        <TextInput
          name="name"
          required
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError(undefined);
          }}
        />
      </Field>
      <Button type="submit" variant="filled">Create project</Button>
    </form>
  );
}
```

## Tint and color scheme

By default, HackerUI is monochrome: `t.color.accent` resolves to `{color.text}` (`src/theme.ts`). Every derived accent token (`onAccent`, `accentText`, `accentHover`, `accentActive`, `accentSoft`, `accentSoftActive`) follows `accent` automatically.

### Tinting a subtree or a single control

Put the `tint` layer class (`src/theme.ts`) on an element and set the `--tint` CSS custom property to any valid CSS color:

```tsx
import { button, tint } from 'hacker-ui';

<section className={tint} style={{ '--tint': 'tomato' } as React.CSSProperties}>
  <button className={button({ variant: 'filled' })}>Save</button>
</section>
```

In React, every component accepts a `color` prop (`src/react/withClass.ts`), which appends `tint` to `className` and sets `'--tint': color` in `style`. You can pass a CSS color or a theme token from `t`:

```tsx
import { t } from 'hacker-ui';
import { Button } from 'hacker-ui/react';

<Button variant="filled" color="tomato">Save</Button>
<Button variant="filled" color={t.color.danger}>Delete</Button>
```

### Forcing light or dark

The theme declares `colorScheme: 'light dark'` (`src/theme.ts`), so the page follows the user's system preference by default. To force a scheme on `<html>` or on any subtree, add the `dark` or `light` class exported from `hacker-ui`:

```tsx
import { dark, light } from 'hacker-ui';

<aside className={dark}>Always dark</aside>
<section className={light}>Always light</section>
```

Each scheme export combines its Flair layer (`hui-dark` or `hui-light`) with a block that paints `background: ${t.color.surface}` and `color: ${t.color.text}` (`src/theme.ts`), so a dark panel inside a light page paints its own surface and text.

## Where to go next

- [Tokens and theme](./guides/01-tokens-and-theme.md) — `src/theme.ts`, accent derivation, and layers.
- [Recipes, parts, and variants](./guides/02-recipes-parts-and-variants.md) — `recipe`, `slotRecipe`, and the variant contract.
- [State and validation](./guides/03-state-and-validation.md) — native and ARIA states, `Field` wiring, and focus management.
- [Feedback, loading, and empty states](./guides/04-feedback-loading-and-empty.md) — `alert`, `progress`, and `emptyState`.
- [Selection and navigation](./guides/05-selection-and-navigation.md) — `segmented`, `navList`, `menu`, `list`, and `table`.
- [Composing a flow](./guides/06-composing-a-flow.md) — building the settings-and-invite workbench flow and its edge cases.
- [For agents](./guides/07-for-agents.md) — using `llms.txt`, recipe metadata, and `flair check`.
- Repository `llms.txt`, `PROGRESS.md`, and the Git history for the current 1.0 upgrade log and commit-level design rationale.
