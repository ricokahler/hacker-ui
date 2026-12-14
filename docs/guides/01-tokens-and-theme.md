# Tokens and theme

HackerUI defines every design token in one file (`src/theme.ts`), derives its accent shades from a single `accent` token, and changes brand or color scheme through Flair layers.

## One token source

All tokens live in `t = theme({ ... })` in `src/theme.ts`, exported from `hacker-ui` (`src/index.ts`). Flair compiles each token path into a CSS custom property (for example, `t.color.lineStrong` becomes `var(--color-line-strong)`).

Every color token uses `light-dark()` or derives from another token, so a single stylesheet serves both light and dark modes under `colorScheme: 'light dark'`.

### Neutral and semantic colors

| Token | Value in `src/theme.ts` | Role |
| --- | --- | --- |
| `t.color.surface` | `light-dark(#ffffff, #121214)` | Page and control background |
| `t.color.raised` | `light-dark(#ffffff, #1c1c1f)` | Elevated surfaces (`modal`, `drawer`, `menu`) |
| `t.color.sunken` | `light-dark(#f4f4f5, #0b0b0c)` | Readonly inputs, striped table rows |
| `t.color.line` | `light-dark(#e4e4e7, #2c2c30)` | Hairline borders and dividers |
| `t.color.lineStrong` | `light-dark(#8b8b93, #6b6b73)` | Input, checkbox, radio, and dashed empty-state borders |
| `t.color.text` | `light-dark(#111113, #ededee)` | Primary body and heading text |
| `t.color.muted` | `light-dark(#5c5c64, #a3a3ab)` | Secondary text, hints, placeholders, icons |
| `t.color.danger` | `light-dark(#c62a1e, #ff7b70)` | Errors, invalid borders, required mark, danger alert |
| `t.color.warning` | `light-dark(#975100, #f0a73e)` | Warning alert |
| `t.color.success` | `light-dark(#167c39, #52c476)` | Success alert |
| `t.color.info` | `light-dark(#0b5dcc, #70b4ff)` | Informational tint |
| `t.color.scrim` | `light-dark(rgb(17 17 19 / 0.4), rgb(0 0 0 / 0.64))` | Modal and drawer backdrop |

### Type, spacing, controls, radius, and motion

| Group | Tokens in `src/theme.ts` |
| --- | --- |
| `t.font` | `sans` (`system-ui, sans-serif`), `mono` (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`), `label` (`700 {type.label}/1 {font.mono}`) |
| `t.type` | `label` (`12px`), `small` (`13px`), `body` (`15px`), `title` (`18px`), `heading` (`24px`), `display` (`40px`) |
| `t.leading` | `tight` (`1.25`), `body` (`1.6`) |
| `t.tracking` | `0.06em` (paired with `t.font.label` and `text-transform: uppercase`) |
| `t.space` | `1` (`4px`), `2` (`8px`), `3` (`12px`), `4` (`16px`), `5` (`20px`), `6` (`24px`), `8` (`32px`), `10` (`40px`), `12` (`48px`), `16` (`64px`) |
| `t.control` | `sm` (`28px`), `md` (`36px`), `lg` (`44px`) |
| `t.radius` | `2px` |
| `t.duration` | `120ms` |

`src/theme.ts` also registers three global rules via `css.global`:

- `body` resets margin and sets `background: ${t.color.surface}`, `color: ${t.color.text}`, and the default body font.
- `:focus-visible` draws a `2px solid ${t.color.accentText}` ring with `outline-offset: 2px`.
- `@media (prefers-reduced-motion: reduce)` sets `--duration: 0s` on `:root`.

## The accent and what derives from it

Without a tint, `t.color.accent` is `{color.text}` (`src/theme.ts`), which keeps the interface monochrome. Six tokens derive directly from `{color.accent}`:

| Token | Formula in `src/theme.ts` | Purpose |
| --- | --- | --- |
| `t.color.onAccent` | `readableColor('{color.accent}')` | Black or white text on a filled accent surface |
| `t.color.accentText` | `light-dark(oklch(from {color.accent} min(l, 0.48) c h), oklch(from {color.accent} max(l, 0.74) c h))` | Clamps OKLCH lightness so any accent stays readable as text on `surface` in both light and dark modes |
| `t.color.accentHover` | `oklch(from {color.accent} calc(l * 0.8 + 0.112) c h)` | Filled button hover; moves lightness toward the middle without breaking `onAccent` contrast |
| `t.color.accentActive` | `oklch(from {color.accent} calc(l * 0.65 + 0.196) c h)` | Filled button active state |
| `t.color.accentSoft` | `transparentize('{color.accent}', 0.88)` | Subtle translucent wash for chips, hovered rows, progress track |
| `t.color.accentSoftActive` | `transparentize('{color.accent}', 0.78)` | Stronger wash for pressed outlined/ghost buttons and active rows |

Because every derived token references `{color.accent}`, overriding `accent` recomputes all six in CSS with zero runtime color JavaScript.

## Using tokens in your own Flair blocks

Import `t` from `hacker-ui` and interpolate its tokens into your own `css` blocks (`.flair/packages/flair/llms.txt`). Never hard-code hex values inside a Flair block; `flair check` rejects raw colors and verifies contrast across schemes and layers.

```ts
import { css } from 'flair';
import { t } from 'hacker-ui';

export const card = css`
  display: grid;
  gap: ${t.space[3]};
  padding: ${t.space[4]};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};
  background: ${t.color.raised};
  color: ${t.color.text};
`;
```

## Layers: `tint`, `dark`, and `light`

Flair layers override tokens for an element and its descendants without a React context provider. Because layer names are global CSS classes, HackerUI prefixes its three layers with `hui-` (`src/theme.ts`):

- `tint`: `t.layer('hui-tint', { color: { accent: 'var(--tint)' } })`. Points `accent` at the `--tint` CSS custom property so any runtime color updates all derived accent tokens.
- `dark`: combines `t.layer('hui-dark', { colorScheme: 'dark' })` with a `paint` block (`background: ${t.color.surface}; color: ${t.color.text};`).
- `light`: combines `t.layer('hui-light', { colorScheme: 'light' })` with the same `paint` block.

A layer alone only changes CSS variables, not element properties. Bundling `paint` into `dark` and `light` ensures that putting `dark` on an `<aside>` inside a light page immediately paints that panel's own surface and text.

### Nesting layers

Layers compose on the same element or across nested elements. You can set a page-wide tint on `<html>` or `<main>`, force a sidebar to `dark`, and tint a single destructive button to `t.color.danger`:

```tsx
import { dark, t, tint } from 'hacker-ui';
import { Button } from 'hacker-ui/react';

<main className={tint} style={{ '--tint': '#2563eb' } as React.CSSProperties}>
  <Button variant="filled">Save changes</Button>
  <aside className={dark}>
    <Button variant="outlined">Preview in dark</Button>
    <Button variant="filled" color={t.color.danger}>Delete workspace</Button>
  </aside>
</main>
```

In React, passing `color` to any component runs through `withClass` (`src/react/withClass.ts`), which adds `tint` and sets `--tint` on that element. For plain markup, add the `tint` class and inline `style="--tint: ..."` yourself.
