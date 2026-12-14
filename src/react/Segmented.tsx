import { createContext, use, useId, type ComponentProps, type ReactNode } from 'react';
import type { RecipeVariants } from '../recipe.js';
import { segmented } from '../segmented.js';
import { withClass, type Tinted } from './withClass.js';

type Group = RecipeVariants<typeof segmented> & {
  name: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

const GroupContext = createContext<Group>({ name: '' });

export type SegmentedProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  Tinted &
  RecipeVariants<typeof segmented> & {
    /** The radios' name, for forms. One is made when it is left out. */
    name?: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
  };

/** A `role="radiogroup"` of `Segmented.Option`s. Give it an `aria-label` or `aria-labelledby`. */
export function Segmented({ name, value, defaultValue, onValueChange, size, ...props }: SegmentedProps) {
  const made = useId();
  return (
    <GroupContext value={{ name: name ?? made, value, defaultValue, onValueChange, size }}>
      <div role="radiogroup" {...withClass(segmented({ size }).root, props)} />
    </GroupContext>
  );
}

type OptionProps = Omit<ComponentProps<'input'>, 'type' | 'name' | 'value' | 'size' | 'children' | 'color'> &
  Tinted & { value: string; children: ReactNode };

/** A `<label>` around a real radio and its text. Other props go on the radio. */
Segmented.Option = function Option({ value, children, className, style, color, onChange, ...input }: OptionProps) {
  const group = use(GroupContext);
  return (
    <label {...withClass(segmented({ size: group.size }).option, { className, style, color })}>
      <input
        type="radio"
        name={group.name}
        value={value}
        checked={group.value === undefined ? undefined : group.value === value}
        defaultChecked={group.defaultValue === undefined ? undefined : group.defaultValue === value}
        onChange={(event) => {
          onChange?.(event);
          if (event.currentTarget.checked) group.onValueChange?.(value);
        }}
        {...input}
      />
      {children}
    </label>
  );
};
