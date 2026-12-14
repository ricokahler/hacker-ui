# For agents

HackerUI exposes machine-readable recipe metadata, one set of names across plain markup and React, and compile-time checks through Flair so coding agents can inspect and verify UI changes without guessing.

## What to read first

1. `llms.txt` in the repository root (packaged in `files` in `package.json` and published at `/llms.txt` by `scripts/build-site.sh`) is the single-page reference for HackerUI. It states the counted vocabulary (`1 theme, 3 layers, 20 components, 43 parts, 10 variants with 27 options`), verified automatically by `test/library.test.ts`.
2. `.flair/packages/flair/llms.txt` (or `flair`'s packaged `llms.txt`) documents every rule enforced by the Flair compiler (`theme`, `t.layer`, `css`, `css.global`, color functions, and `flair check`).
3. `PROGRESS.md` records the current 1.0 status, browser eval criteria, and what is intentionally omitted (no tabs, no toasts, no date pickers).

## Identical imports across markup and React

Every control keeps one name across `hacker-ui` (`src/index.ts`) and `hacker-ui/react` (`src/react/index.ts`):

- Plain markup / any framework: `import { alert, button, field, navList, segmented, t, tint, dark, light } from 'hacker-ui';`
- React 19: `import { Alert, Button, Field, NavList, Segmented, Switch } from 'hacker-ui/react';`

The only extra export in `hacker-ui/react` is `Switch` (`src/react/Switch.tsx`), which renders `<input type="checkbox" role="switch" className={checkbox()} />` (`src/checkbox.ts`). Every React component appends caller `className` last and accepts `color?: string` (`src/react/withClass.ts`).

## Reading recipe metadata

Every component export in `src/index.ts` is a Flair `Recipe` or `SlotRecipe`, made with `recipe` or `slotRecipe` from `flair`. Agents and tools can read valid variant values, defaults, and slot names directly from the exported function instead of inferring them from CSS:

```ts
import { alert, button, field, navList } from 'hacker-ui';

button.variantKeys;     // { variant: ['filled', 'outlined', 'ghost'], size: ['sm', 'md', 'lg'], icon: ['true', 'false'] }
button.defaultVariants; // { variant: 'outlined', size: 'md', icon: false }

alert.slots;            // ['root', 'title']
alert.variantKeys;      // { tone: ['accent', 'success', 'warning', 'danger'] }
alert.defaultVariants;  // { tone: 'accent' }

field.slots;            // ['root', 'label', 'hint', 'error']
navList.variantKeys;    // { orientation: ['vertical', 'horizontal'] }
```

Use `VariantProps<typeof fn>` (from `flair`, and re-exported as a type by `hacker-ui`) to type props when building a thin wrapper around a HackerUI recipe.

## Hard rules to follow

- **No raw colors in Flair blocks.** Always use tokens from `t` (`src/theme.ts`) or Flair's color functions (`darken`, `lighten`, `mix`, `transparentize`, `readableColor`). `flair check` fails on raw hex or RGB colors in `css` blocks.
- **No runtime interpolations in `css` blocks.** Flair compiles blocks statically without executing module code. Pass dynamic values through CSS custom properties (`--tint` or your own variable in `style`).
- **No state variants.** Never invent props like `invalid`, `active`, or `selected`. Use `:user-invalid` / `aria-invalid`, `aria-current`, `aria-pressed`, `:checked`, `:indeterminate`, `:disabled`, and `aria-busy`.
- **No `open` attribute on native `<dialog>`.** Open with `showModal()` or `command="show-modal"`, or use React's `<Modal open={...} onClose={...}>` (`src/react/useDialog.ts`).
- **No `role="menu"` on `Menu`.** `Menu.List` uses the Popover API with plain `<button>` and `<a>` items navigated by Tab (`src/menu.ts`).
- **Do not install from npm for 1.0.** Neither HackerUI 1.0 nor Flair 1.0 is published to npm yet (`package.json`, `scripts/setup-flair.sh`); use the tarballs from `https://hacker-ui.netlify.app/` or build from source.

## What to verify before finishing

Run the repository checks defined in `package.json` and `.flair/packages/flair/llms.txt`:

```sh
pnpm typecheck            # checks VariantProps selections and React 19 prop types
pnpm check                # flair check: unknown tokens, raw colors, contrast across schemes and layers
npx flair check --json    # machine-readable diagnostics with suggested fixes where available
npx flair manifest --md   # prints the project's tokens and layers
pnpm build                # builds the package (dist/) and site (site/dist/)
pnpm test                 # runs package tests (test/library.test.ts) and browser tests
```

Confirm in a real browser that:

1. Every interactive control is reachable by Tab with a visible `:focus-visible` ring.
2. Both light and dark schemes, and any applied `tint`, keep readable text contrast.
3. Invalid form fields announce their error via `aria-describedby` / `aria-errormessage` and receive focus on failed submission.
4. No sideways scroll appears at 390px or 1440px viewports (`PROGRESS.md`, Stage 5).
