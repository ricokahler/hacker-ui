# Recipes, parts, and variants

Every component in HackerUI is either a `recipe` (one element) or a `slotRecipe` (multiple parts) defined with `src/recipe.ts`, giving plain markup, React wrappers, and tools one uniform contract.

## `recipe` vs `slotRecipe`

Both functions live in `src/recipe.ts` and are exported from `hacker-ui` (`src/index.ts`). `src/recipe.ts` wraps Flair's `recipe` and `slotRecipe` (`.flair/packages/flair/src/recipe.ts`) to keep variant metadata readable at run time without changing how Flair chooses classes.

- `recipe({ base, variants, defaultVariants, compoundVariants })` returns a function `(options?) => string`. Call it with no arguments for defaults (`anchor()`, `button()`, `textInput()`), pass a variant selection (`button({ variant: 'filled', size: 'sm' })`), or append a trailing `className` (`button({ variant: 'filled', className: myClass })`). Passing `null` for a variant omits even its default.
- `slotRecipe({ slots, base, variants, defaultVariants, compoundVariants })` returns a function `(options?) => Record<S, string>`. Call it to get one class string per named part (`field().root`, `alert({ tone: 'danger' }).title`, `navList({ orientation: 'horizontal' }).link`). Passing a `className` string appends to the first slot (`root`); passing an object (`{ root, title }`) appends to the named slots.

`src/recipe.ts` attaches runtime metadata to every returned function:

- `fn.variantKeys`: an object mapping each variant name to the array of valid string keys (for example, `button.variantKeys` is `{ variant: ['filled', 'outlined', 'ghost'], size: ['sm', 'md', 'lg'], icon: ['true', 'false'] }`).
- `fn.defaultVariants`: the default selection object (`button.defaultVariants` is `{ variant: 'outlined', size: 'md', icon: false }`).
- `fn.slots` (on `slotRecipe` only): the readonly tuple of part names (`field.slots` is `['root', 'label', 'hint', 'error']`).

### Boolean variants and TypeScript types

In Flair's recipe types (`.flair/packages/flair/src/recipe.ts`), a variant whose keys are `'true'` and `'false'` accepts booleans (`button({ icon: true })`, `table({ striped: true })`). Use `VariantProps<typeof fn>` (re-exported from `flair` in `src/recipe.ts` and `src/index.ts`) to derive the typed selection object without `className` for wrapper props (`src/button.ts`, `src/select.ts`, `src/table.ts`, `src/textInput.ts`):

```ts
import { button, type VariantProps } from 'hacker-ui';

type ButtonVariants = VariantProps<typeof button>;
// { readonly variant?: 'filled' | 'outlined' | 'ghost' | null; readonly size?: 'sm' | 'md' | 'lg' | null; readonly icon?: boolean | null }
```

## Complete component inventory

Every component in `src/index.ts` follows this contract:

| Component | Source | Kind | Slots | Variants (default) |
| --- | --- | --- | --- | --- |
| `alert` | `src/alert.ts` | `slotRecipe` | `root`, `title` | `tone`: `accent` (default), `success`, `warning`, `danger` |
| `anchor` | `src/anchor.ts` | `recipe` | — | none |
| `button` | `src/button.ts` | `recipe` | — | `variant`: `filled`, `outlined` (default), `ghost`; `size`: `sm`, `md` (default), `lg`; `icon`: `false` (default), `true` |
| `checkbox` | `src/checkbox.ts` | `recipe` | — | none (`role="switch"` draws a switch) |
| `chip` | `src/chip.ts` | `slotRecipe` | `root`, `remove` | none |
| `drawer` | `src/drawer.ts` | `slotRecipe` | `root`, `header`, `body`, `footer` | none |
| `emptyState` | `src/emptyState.ts` | `slotRecipe` | `root`, `title`, `body`, `actions` | none |
| `field` | `src/field.ts` | `slotRecipe` | `root`, `label`, `hint`, `error` | none |
| `list` | `src/list.ts` | `slotRecipe` | `root`, `row`, `main` | none |
| `menu` | `src/menu.ts` | `slotRecipe` | `root`, `list`, `item` | none |
| `modal` | `src/modal.ts` | `slotRecipe` | `root`, `header`, `body`, `footer` | none |
| `navList` | `src/navList.ts` | `slotRecipe` | `root`, `heading`, `list`, `link` | `orientation`: `vertical` (default), `horizontal` |
| `progress` | `src/progress.ts` | `recipe` | — | `size`: `sm`, `md` (default) |
| `radio` | `src/radio.ts` | `recipe` | — | none |
| `segmented` | `src/segmented.ts` | `slotRecipe` | `root`, `option` | `size`: `sm`, `md` (default), `lg` |
| `select` | `src/select.ts` | `recipe` | — | `size`: `sm`, `md` (default), `lg` |
| `table` | `src/table.ts` | `recipe` | — | `striped`: `false` (default), `true` |
| `textArea` | `src/textArea.ts` | `recipe` | — | none |
| `textInput` | `src/textInput.ts` | `recipe` | — | `size`: `sm`, `md` (default), `lg` |
| `tooltip` | `src/tooltip.ts` | `slotRecipe` | `root`, `tip` | none |

In `hacker-ui/react` (`src/react/index.ts`), `Switch` (`src/react/Switch.tsx`) is a 21st React export that renders `<input type="checkbox" role="switch">` using `checkbox()`.

## Compound variants

Both `recipe` and `slotRecipe` support `compoundVariants` (`.flair/packages/flair/src/recipe.ts`): each entry has `{ when, className }`, adding `className` when every variant listed in `when` matches the resolved selection (including defaults). A value in `when` can be a single option or an array of options.

None of the 20 built-in components in `src/*.ts` currently define `compoundVariants`, because their variants are orthogonal. You can use `compoundVariants` in your own recipes built on HackerUI tokens:

```ts
import { css } from 'flair';
import { recipe, t } from 'hacker-ui';

const badge = recipe({
  base: css`
    display: inline-flex;
    align-items: center;
    border: 1px solid transparent;
    border-radius: ${t.radius};
    font: ${t.font.label};
  `,
  variants: {
    emphasis: {
      subtle: css`background: ${t.color.accentSoft}; color: ${t.color.accentText};`,
      solid: css`background: ${t.color.accent}; color: ${t.color.onAccent};`,
    },
    size: {
      sm: css`padding: 0 ${t.space[2]};`,
      lg: css`padding: ${t.space[1]} ${t.space[3]};`,
    },
  },
  defaultVariants: { emphasis: 'subtle', size: 'sm' },
  compoundVariants: [
    {
      when: { emphasis: 'subtle', size: 'lg' },
      className: css`border-color: ${t.color.line};`,
    },
  ],
});
```

For `slotRecipe`, each `compoundVariants` entry takes a `className` object keyed by slot name (`SlotClasses<S>`).

## Why state is never a variant

HackerUI has no `invalid`, `disabled`, `selected`, `active`, `checked`, or `loading` variants (`PROGRESS.md`, Stage 3). Every interactive or semantic state comes from a native HTML pseudo-class or ARIA attribute in CSS:

- Invalid fields style `:user-invalid` and `[aria-invalid='true']` (`src/input.ts`, `src/field.ts`).
- Disabled controls style `:disabled` and (where applicable) `[aria-disabled='true']` (`src/button.ts`, `src/menu.ts`, `src/input.ts`).
- Pressed chips style `[aria-pressed='true']` (`src/chip.ts`).
- Current navigation links and rows style `[aria-current]:not([aria-current='false'])` (`src/navList.ts`, `src/list.ts`).
- Selected radios, checkboxes, and segmented options style `:checked` and `:indeterminate` (`src/checkbox.ts`, `src/radio.ts`, `src/segmented.ts`).

When state is a CSS variant prop (`<Input invalid />`), it is easy to paint a red border while forgetting `aria-invalid="true"`. Reading the native or ARIA state directly makes the accessible state the single source of truth for the styling.
