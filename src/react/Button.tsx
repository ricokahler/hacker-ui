import type { ComponentProps } from 'react';
import { button, type ButtonOptions } from '../button.js';
import { withClass, type Tinted } from './withClass.js';

/** A `<button>`. For a link that looks like a button, put `button()` on an `<a>`. */
export function Button({ variant, size, icon, ...props }: ComponentProps<'button'> & ButtonOptions & Tinted) {
  return <button {...withClass(button({ variant, size, icon }), props)} />;
}
