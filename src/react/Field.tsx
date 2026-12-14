import { createContext, isValidElement, use, useId, type ComponentProps, type ReactNode } from 'react';
import { field } from '../field.js';
import { withClass, type Tinted } from './withClass.js';

const parts = field();

type FieldWiring = { id: string; describedBy?: string; errorId?: string };

const FieldContext = createContext<FieldWiring | null>(null);

export type FieldProps = Omit<ComponentProps<'div'>, 'children'> &
  Tinted & {
    label: ReactNode;
    /** Help that is always there, such as a format. */
    hint?: ReactNode;
    /** The app's error. While it is set the control is `aria-invalid` and the error shows. */
    error?: ReactNode;
    /** One control: TextInput, TextArea, Select, Checkbox or Switch. It takes its id and descriptions from the field. */
    children: ReactNode;
  };

/** A label, one control, a hint and an error, wired together by ids. */
export function Field({ label, hint, error, children, ...props }: FieldProps) {
  const id = useId();
  // The field and its control share one id: the one given to the direct
  // child, or a made one. A control nested deeper takes it too, even over an
  // id of its own, so the label always names it.
  const own = isValidElement<{ id?: string }>(children) ? children.props.id : undefined;
  const controlId = own ?? `${id}-control`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div {...withClass(parts.root, props)}>
      <label htmlFor={controlId} className={parts.label}>
        {label}
      </label>
      <FieldContext value={{ id: controlId, describedBy, errorId }}>{children}</FieldContext>
      {hint && (
        <p id={hintId} className={parts.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={parts.error}>
          {error}
        </p>
      )}
    </div>
  );
}

type Wirable = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: ComponentProps<'input'>['aria-invalid'];
  'aria-errormessage'?: string;
};

/**
 * Inside a Field, gives a control the field's id, descriptions and invalid
 * state. The id is always the field's, so the label names the control; for
 * the others the control's own props win.
 */
export function useField<P extends Wirable>(props: P): P {
  const wiring = use(FieldContext);
  if (!wiring) return props;
  const describedBy = [wiring.describedBy, props['aria-describedby']].filter(Boolean).join(' ') || undefined;
  return {
    ...props,
    id: wiring.id,
    'aria-describedby': describedBy,
    'aria-invalid': props['aria-invalid'] ?? (wiring.errorId ? true : undefined),
    'aria-errormessage': props['aria-errormessage'] ?? wiring.errorId,
  };
}
