import type { ComponentProps } from 'react';
import { radio } from '../radio.js';
import { withClass, type Tinted } from './withClass.js';

export function Radio(props: Omit<ComponentProps<'input'>, 'type'> & Tinted) {
  return <input type="radio" {...withClass(radio(), props)} />;
}
