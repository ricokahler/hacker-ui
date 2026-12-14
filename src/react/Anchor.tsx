import type { ComponentProps } from 'react';
import { anchor } from '../anchor.js';
import { withClass, type Tinted } from './withClass.js';

export function Anchor(props: ComponentProps<'a'> & Tinted) {
  return <a {...withClass(anchor(), props)} />;
}
