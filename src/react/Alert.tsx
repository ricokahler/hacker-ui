import type { ComponentProps } from 'react';
import { alert } from '../alert.js';
import type { RecipeVariants } from '../recipe.js';
import { withClass, type Tinted } from './withClass.js';

/**
 * A `<div>` with `role="alert"` for a `danger` tone and `role="status"` for
 * the others; pass `role` to choose. Mount it with its words so screen
 * readers announce them once.
 */
export function Alert({ tone, ...props }: ComponentProps<'div'> & RecipeVariants<typeof alert> & Tinted) {
  return <div role={tone === 'danger' ? 'alert' : 'status'} {...withClass(alert({ tone }).root, props)} />;
}

Alert.Title = function Title(props: ComponentProps<'p'> & Tinted) {
  return <p {...withClass(alert().title, props)} />;
};
