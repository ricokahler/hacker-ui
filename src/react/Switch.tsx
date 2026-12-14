import type { ComponentProps } from 'react';
import { checkbox } from '../checkbox.js';
import { useField } from './Field.js';
import { withClass, type Tinted } from './withClass.js';

/** A checkbox with `role="switch"`, which the checkbox class draws as a switch. */
export function Switch(props: Omit<ComponentProps<'input'>, 'type' | 'role'> & Tinted) {
  return <input type="checkbox" role="switch" {...withClass(checkbox(), useField(props))} />;
}
