import type { ComponentProps } from 'react';
import { textInput, type TextInputOptions } from '../textInput.js';
import { useField } from './Field.js';
import { withClass, type Tinted } from './withClass.js';

export function TextInput({ size, ...props }: Omit<ComponentProps<'input'>, 'size'> & TextInputOptions & Tinted) {
  return <input {...withClass(textInput({ size }), useField(props))} />;
}
