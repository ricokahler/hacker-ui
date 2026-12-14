import type { ComponentProps } from 'react';
import { progress } from '../progress.js';
import type { RecipeVariants } from '../recipe.js';
import { withClass, type Tinted } from './withClass.js';

/** A `<progress>`. Leave `value` out while the amount is unknown. Label it with `aria-label` or a `<label>`. */
export function Progress({ size, ...props }: ComponentProps<'progress'> & RecipeVariants<typeof progress> & Tinted) {
  return <progress {...withClass(progress({ size }), props)} />;
}
