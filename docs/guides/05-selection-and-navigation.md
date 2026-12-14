# Selection and navigation

HackerUI builds choices, navigation, menus, lists, and tables on native HTML elements so keyboard navigation, form submission, and screen-reader roles come from the browser.

## Segmented control (`segmented`)

`segmented` (`src/segmented.ts`) is a `slotRecipe` with slots `root` and `option`, and a `size` variant (`'sm'`, `'md'` default, `'lg'`).

Under the hood it is a real radio group: `root` is a `<div role="radiogroup">` (or `<fieldset>`) and each `option` is a `<label>` wrapping a visually transparent `<input type="radio">` and its text. Because the radios stay real:

- Arrow keys move selection across options.
- The entire group takes one Tab stop.
- Forms submit the chosen `name`/`value` without JavaScript.
- `src/segmented.ts` styles selection with `&:has(> input:checked)`, focus with `&:has(> input:focus-visible)`, and disabled options with `&:has(> input:disabled)`.

React (`src/react/Segmented.tsx`) passes `name`, `value`, `defaultValue`, `onValueChange`, and `size` to `Segmented.Option` through context. If you omit `name`, `Segmented` generates one with `useId()`. Always label the group with `aria-label` or `aria-labelledby`:

```tsx
import { Segmented } from 'hacker-ui/react';

<Segmented
  aria-label="Control size"
  name="size"
  value={size}
  onValueChange={(next) => setSize(next as 'sm' | 'md' | 'lg')}
>
  <Segmented.Option value="sm">Small</Segmented.Option>
  <Segmented.Option value="md">Medium</Segmented.Option>
  <Segmented.Option value="lg">Large</Segmented.Option>
</Segmented>
```

Plain markup (`src/segmented.ts`):

```ts
import { segmented } from 'hacker-ui';

const seg = segmented({ size: 'sm' });
```

```html
<div role="radiogroup" aria-label="Control size" class="/* seg.root */">
  <label class="/* seg.option */"><input type="radio" name="size" value="sm" />Small</label>
  <label class="/* seg.option */"><input type="radio" name="size" value="md" checked />Medium</label>
  <label class="/* seg.option */"><input type="radio" name="size" value="lg" />Large</label>
</div>
```

HackerUI does not ship a tabs primitive (`PROGRESS.md`, Stage 3), because tabs need scripted keyboard management. Use `segmented` for choosing a value or view mode and `navList` for navigating routes or page sections.

## Navigation list (`navList`)

`navList` (`src/navList.ts`) is a `slotRecipe` with slots `root` (`<nav>`), `heading` (`<p>`), `list` (`<ul>`), and `link` (`<a>` in an `<li>`), and one variant `orientation`: `'vertical'` (default) or `'horizontal'`.

Mark the active link with `aria-current="page"` for a page or `aria-current="location"` for an in-page section (never a CSS class). `src/navList.ts` styles `[aria-current]:not([aria-current='false'])` with `t.color.accentText`, `font-weight: 650`, and a `2px` accent bar on the inline-start edge (`vertical`) or block-end edge (`horizontal`).

In React (`src/react/NavList.tsx`), `NavList` shares `orientation` via context and `NavList.Link` accepts `current?: boolean | 'page' | 'location' | 'step'` and renders the wrapping `<li>`:

```tsx
import { NavList } from 'hacker-ui/react';

<NavList aria-label="Workspace settings" orientation="vertical">
  <div>
    <NavList.Heading id="nav-general">General</NavList.Heading>
    <NavList.List aria-labelledby="nav-general">
      <NavList.Link href="#profile" current="location">Profile</NavList.Link>
      <NavList.Link href="#members">Members</NavList.Link>
    </NavList.List>
  </div>
</NavList>
```

When a page has more than one `<nav>`, give each `NavList` a distinct `aria-label`.

## Popover menu (`menu`)

`menu` (`src/menu.ts`) is a `slotRecipe` with slots `root`, `list`, and `item`, and no variants. It pairs a `<button popovertarget="id">` with a `<div popover id="id">` inside `root`.

- Do **not** add `role="menu"`. Menu items are plain `<button>` and `<a>` elements; Tab moves through them, and Escape or clicking outside closes the popover (`src/menu.ts`, `llms.txt`).
- Put a `<kbd>` inside an item for right-aligned shortcut hints, and `<hr>` between groups of items.
- Where the browser supports CSS anchor positioning (`@supports (position-area: block-end)`), `src/menu.ts` anchors the list to the trigger button and flips if needed. Elsewhere the menu opens centered like a standard popover.

In React (`src/react/Menu.tsx`), `Menu.List` sets `popover="auto"` and `Menu.Item` closes its open popover after `onClick`. For a link item, apply `menu().item` to an `<a>`. In plain markup, add `popovertarget="id" popovertargetaction="hide"` to button items so clicking closes the menu:

```tsx
import { menu } from 'hacker-ui';
import { Button, Menu } from 'hacker-ui/react';

<Menu>
  <Button popoverTarget="member-actions">Actions</Button>
  <Menu.List id="member-actions">
    <Menu.Item onClick={copyEmail}>Copy email <kbd>C</kbd></Menu.Item>
    <hr />
    <a className={menu().item} href="#audit">View log</a>
  </Menu.List>
</Menu>
```

## List (`list`)

`list` (`src/list.ts`) is a `slotRecipe` with slots `root` (`<ul>`), `row` (`<li>`, or an `<a>`/`<button>` inside a plain `<li>` for a clickable row), and `main` (the flexible middle area).

- Anything before `main` is leading content (for example, a 16px SVG icon); anything after `main` is trailing content (such as a `Chip` or action button).
- A `<small>` inside `main` renders as muted secondary text.
- `[aria-current]:not([aria-current='false'])` and `[aria-selected='true']` highlight a row with `t.color.accentSoft`.

```tsx
import { list } from 'hacker-ui';
import { Chip, List } from 'hacker-ui/react';

<List>
  <List.Row aria-current="true">
    <List.Main>
      alex@example.com
      <small>Admin · added just now</small>
    </List.Main>
    <Chip>Local</Chip>
  </List.Row>
  <li>
    <button type="button" className={list().row} onClick={selectMember}>
      <span className={list().main}>sam@example.com<small>Member</small></span>
    </button>
  </li>
</List>
```

## Table (`table`)

`table` (`src/table.ts`) is a `recipe` with one boolean variant, `striped` (default `false`). Apply `table({ striped })` to a `<div>` around a native `<table>`.

The wrapper scrolls sideways (`overflow-x: auto`) when the table exceeds the viewport width, sets `font-variant-numeric: tabular-nums` for aligned numbers, and styles `th`, `td`, `thead th`, `tbody tr + tr`, and `caption`.

In React (`src/react/Table.tsx`), `<Table>` renders the scrolling `<div>` and inner `<table>` for you:

```tsx
import { Table } from 'hacker-ui/react';

<Table striped>
  <caption>Local workspace members</caption>
  <thead>
    <tr>
      <th>Email</th>
      <th>Role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>alex@example.com</td>
      <td>Admin</td>
    </tr>
  </tbody>
</Table>
```
