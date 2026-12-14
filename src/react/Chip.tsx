import type { ComponentProps } from 'react';
import { chip } from '../chip.js';
import { withClass, type Tinted } from './withClass.js';

const parts = chip();

/** A `<span>`. For a clickable chip, put `chip().root` on a `<button>` or `<a>`. */
export function Chip(props: ComponentProps<'span'> & Tinted) {
  return <span {...withClass(parts.root, props)} />;
}

/** Give it an `aria-label`, such as "Remove draft". */
Chip.Remove = function Remove(props: ComponentProps<'button'> & Tinted) {
  return <button type="button" {...withClass(parts.remove, props)} />;
};
