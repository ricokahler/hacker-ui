# Feedback, loading, and empty states

HackerUI covers task feedback, progress, and empty views with three native-first primitives: `alert`, `progress`, and `emptyState`.

## Alerts: tones and live-region roles

`alert` (`src/alert.ts`) is a `slotRecipe` with slots `root` and `title`, and one variant `tone`:

| `tone` | `--hui-tone` in `src/alert.ts` | Default `role` in `src/react/Alert.tsx` | When to use |
| --- | --- | --- | --- |
| `accent` (default) | `t.color.accentText` | `status` | General or neutral updates that follow the page tint |
| `success` | `t.color.success` | `status` | Completed actions (saved settings, created record) |
| `warning` | `t.color.warning` | `status` | Cautions or conflicts that need attention without blocking |
| `danger` | `t.color.danger` | `alert` | Errors or failed operations that interrupt the task |

Note that `src/alert.ts` does not define an `info` tone variant. `t.color.info` exists in `src/theme.ts`, so if you need an informational blue alert under any page tint, pass `color={t.color.info}` on `<Alert>` (or apply `tint` with `--tint` on `alert().root`).

### Visual structure

`src/alert.ts` draws a 4px inline-start bar and sets `Alert.Title` in `var(--hui-tone)`, fills the background with `color-mix(in oklab, var(--hui-tone) 8%, transparent)`, and keeps body text in `t.color.text`. That keeps body copy readable across every tone and under light or dark schemes.

### `role="status"` vs `role="alert"`

- Use `role="status"` for non-urgent updates (polite live region: screen readers announce it when idle).
- Use `role="alert"` only for urgent failures that interrupt the user's current step (assertive live region).
- Mount the alert element with its message already inside so assistive technology announces it once (`src/react/Alert.tsx`).

React (`src/react/Alert.tsx`) picks `role="alert"` when `tone === 'danger'` and `role="status"` otherwise; pass `role` explicitly to override:

```tsx
import { Alert } from 'hacker-ui/react';

<Alert tone="success">
  <Alert.Title>Member invited</Alert.Title>
  <p>alex@example.com was added to the local workspace.</p>
</Alert>

<Alert tone="danger">
  <Alert.Title>Could not save</Alert.Title>
  <p>The local commit failed. Your entries were kept so you can try again.</p>
</Alert>
```

Plain markup (`src/alert.ts`):

```ts
import { alert } from 'hacker-ui';

const parts = alert({ tone: 'warning' });
```

```html
<div role="status" class="/* parts.root */">
  <p class="/* parts.title */">Already invited</p>
  <p>alex@example.com is already in the list.</p>
</div>
```

HackerUI does not ship a toast component (`PROGRESS.md`, Stage 3). Auto-dismiss timing, stacking, and focus behavior belong to the app, not a stylesheet.

## Loading: `progress` and `aria-busy`

`progress` (`src/progress.ts`) is a `recipe` for the native `<progress>` element with one variant, `size`: `'sm'` (`4px` tall) or `'md'` (`8px` tall, default).

### Determinate vs indeterminate

- **Determinate:** set both `value` and `max`. The bar fills proportionally using `t.color.accent` on a `t.color.accentSoft` track.
- **Indeterminate:** omit `value`. The browser matches `:indeterminate`, and `src/progress.ts` animates a sweep (`@keyframes hui-sweep`). Under `prefers-reduced-motion: reduce`, the animation stops and the highlight rests at `50%`.

### Labeling and `aria-busy`

Always give `<progress>` an accessible name (`aria-label` or a `<label>`), and mark the container whose content is updating with `aria-busy="true"` until loading finishes (`src/progress.ts`, `src/react/Progress.tsx`). HackerUI attaches no CSS rule to `aria-busy`; it is purely for assistive technology.

```tsx
import { Progress } from 'hacker-ui/react';

<section aria-busy={saving}>
  {saving && <Progress size="sm" aria-label="Saving workspace changes" />}
  {/* content being updated */}
</section>

<Progress value={3} max={5} aria-label="Invites sent" />
```

Plain markup:

```ts
import { progress } from 'hacker-ui';

const barClass = progress({ size: 'md' });
```

```html
<section aria-busy="true">
  <progress aria-label="Loading records" class="/* barClass */"></progress>
</section>
```

## Empty states: `emptyState`

`emptyState` (`src/emptyState.ts`) is a `slotRecipe` with four slots (`root`, `title`, `body`, `actions`) and no variants. Use it when a list, table, or view has no records yet: say what will live there, explain why it is empty, and give the one action that fills it.

In React (`src/react/EmptyState.tsx`), `EmptyState.Title` renders a real heading (`h2`, `h3`, or `h4` via the `level` prop, defaulting to `2`) so the empty view fits the page's heading outline:

```tsx
import { Button, EmptyState } from 'hacker-ui/react';

<EmptyState>
  <EmptyState.Title level={3}>No members yet</EmptyState.Title>
  <EmptyState.Body>
    Invites added in this session appear here. Nothing is sent over the network.
  </EmptyState.Body>
  <EmptyState.Actions>
    <Button variant="filled" onClick={focusInviteInput}>Add first member</Button>
  </EmptyState.Actions>
</EmptyState>
```

Plain markup (`src/emptyState.ts`):

```ts
import { button, emptyState } from 'hacker-ui';

const e = emptyState();
```

```html
<div class="/* e.root */">
  <h3 class="/* e.title */">No members yet</h3>
  <p class="/* e.body */">Invites added in this session appear here.</p>
  <div class="/* e.actions */">
    <button type="button" class="/* button({ variant: 'filled' }) */">Add first member</button>
  </div>
</div>
```
