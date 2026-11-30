# HackerUI

A design system that blends in and looks good, because its brand is no brand.

HackerUI is almost entirely CSS. Every component is a few [Flair](https://github.com/ricokahler/flair) style blocks for native HTML elements and a class string, so it works in any framework. Behavior comes from the platform: `<dialog>` for modals and drawers, popovers with anchor positioning for menus, native inputs for checkboxes, radios, switches and selects. A thin React entry adds typed components.

It is quiet and monochrome until you give it an accent. Pass any color and every accent shade follows it, readable in light and dark.

```tsx
import { button } from 'hacker-ui';

<button class={button({ variant: 'ghost', size: 'sm' })}>Cancel</button>
```

```tsx
import { Button } from 'hacker-ui/react';

<Button variant="filled" color="tomato">Save</Button>
```

## Components

Button, Anchor, Field with Label and HelperText, TextInput, TextArea, Select, Checkbox, Radio, Switch, Chip, List, Table, Modal, Drawer, Menu and Tooltip. [llms.txt](llms.txt) shows each one with its options and an example.

## Use

HackerUI ships its Flair blocks, and your app's Flair build compiles them with your own into one stylesheet. Set up Flair for your build tool (its plugin, and `@import "flair";` in your CSS entry), then name HackerUI as a library in your `package.json`:

```json
{ "flair": { "libs": ["hacker-ui"] } }
```

HackerUI's styles come before yours, so a class you pass to a component wins.

## Status

1.0 is in development and not on npm yet. It is built on Flair 1.0, which is in development too.

## Develop

```sh
scripts/setup-flair.sh   # builds Flair at a pinned commit in .flair; needs Rust
pnpm install
pnpm dev                 # the site
pnpm check               # flair check: tokens, raw colors, contrast
pnpm build               # the package and the site
pnpm test                # browser checks; CHROME_PATH picks the browser
pnpm shots               # screenshots into shots/
```

MIT licensed.
