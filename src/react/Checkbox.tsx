import type { ComponentProps } from 'react';
import { checkbox } from '../checkbox.js';
import { withClass, type Tinted } from './withClass.js';

export function Checkbox(props: Omit<ComponentProps<'input'>, 'type'> & Tinted) {
  return <input type="checkbox" {...withClass(checkbox, props)} />;
}
