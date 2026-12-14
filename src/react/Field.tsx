import { createContext, isValidElement, use, useId, useLayoutEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { field } from '../field.js';
import { withClass, type Tinted } from './withClass.js';

const parts = field();

type FieldWiring = {
  id: string;
  labelId: string;
  describedBy?: string;
  errorId?: string;
  /** A control nested deeper tells the field the id it keeps. */
  claim: (id: string | undefined) => void;
};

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
  // A control keeps an id it is given (links like href="#email" rely on it).
  // The label follows it: the direct child's id is known now, and a control
  // nested deeper claims its id once mounted. Until then, and for screen
  // readers always, aria-labelledby names the control by the label's id.
  const [claimed, claim] = useState<string>();
  const own = isValidElement<{ id?: string }>(children) ? children.props.id : undefined;
  const controlId = own ?? claimed ?? `${id}-control`;
  const labelId = `${id}-label`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div {...withClass(parts.root, props)}>
      <label id={labelId} htmlFor={controlId} className={parts.label}>
        {label}
      </label>
      <FieldContext value={{ id: controlId, labelId, describedBy, errorId, claim }}>{children}</FieldContext>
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
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: ComponentProps<'input'>['aria-invalid'];
  'aria-errormessage'?: string;
};

/**
 * Inside a Field, gives a control the field's id, label, descriptions and
 * invalid state. The control's own props win; an id of its own is kept and
 * the label follows it.
 */
export function useField<P extends Wirable>(props: P): P {
  const wiring = use(FieldContext);
  const own = props.id;
  const claim = wiring?.claim;
  useLayoutEffect(() => {
    if (!claim || own === undefined) return;
    claim(own);
    return () => claim(undefined);
  }, [claim, own]);
  if (!wiring) return props;
  const describedBy = [wiring.describedBy, props['aria-describedby']].filter(Boolean).join(' ') || undefined;
  return {
    ...props,
    id: own ?? wiring.id,
    'aria-labelledby': props['aria-labelledby'] ?? wiring.labelId,
    'aria-describedby': describedBy,
    'aria-invalid': props['aria-invalid'] ?? (wiring.errorId ? true : undefined),
    'aria-errormessage': props['aria-errormessage'] ?? wiring.errorId,
  };
}
