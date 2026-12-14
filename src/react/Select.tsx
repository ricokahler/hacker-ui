import type { ComponentProps } from 'react';
import { select, type SelectOptions } from '../select.js';
import { useField } from './Field.js';
import { withClass, type Tinted } from './withClass.js';

export function Select({ size, ...props }: Omit<ComponentProps<'select'>, 'size'> & SelectOptions & Tinted) {
  return <select {...withClass(select({ size }), useField(props))} />;
}
