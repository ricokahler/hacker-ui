import type { ComponentProps } from 'react';
import { field } from '../field.js';
import { withClass, type Tinted } from './withClass.js';

export function Field(props: ComponentProps<'div'> & Tinted) {
  return <div {...withClass(field.root, props)} />;
}

Field.Label = function Label(props: ComponentProps<'label'> & Tinted) {
  return <label {...withClass(field.label, props)} />;
};

Field.HelperText = function HelperText(props: ComponentProps<'p'> & Tinted) {
  return <p {...withClass(field.helperText, props)} />;
};
