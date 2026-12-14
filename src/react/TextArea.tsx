import type { ComponentProps } from 'react';
import { textArea } from '../textArea.js';
import { useField } from './Field.js';
import { withClass, type Tinted } from './withClass.js';

export function TextArea(props: ComponentProps<'textarea'> & Tinted) {
  return <textarea {...withClass(textArea(), useField(props))} />;
}
