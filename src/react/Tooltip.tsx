import type { ComponentProps } from 'react';
import { tooltip } from '../tooltip.js';
import { withClass, type Tinted } from './withClass.js';

const parts = tooltip();

/** Wraps the control and its `Tooltip.Tip`. Point the control's `aria-describedby` at the tip's `id`. */
export function Tooltip(props: ComponentProps<'span'> & Tinted) {
  return <span {...withClass(parts.root, props)} />;
}

Tooltip.Tip = function Tip(props: ComponentProps<'span'> & Tinted) {
  return <span role="tooltip" {...withClass(parts.tip, props)} />;
};
