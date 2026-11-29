import type { ComponentProps } from 'react';
import { menu } from '../menu.js';
import { withClass, type Tinted } from './withClass.js';

/** Holds the `<button popoverTarget>` and its `Menu.List`. */
export function Menu(props: ComponentProps<'div'> & Tinted) {
  return <div {...withClass(menu.root, props)} />;
}

/** Give it the `id` that the button's `popoverTarget` names. */
Menu.List = function List(props: ComponentProps<'div'> & Tinted) {
  return <div popover="auto" {...withClass(menu.list, props)} />;
};

/** A `<button>` that closes its menu after `onClick`. For a link, put `menu.item` on an `<a>`. */
Menu.Item = function Item({ onClick, ...props }: ComponentProps<'button'> & Tinted) {
  return (
    <button
      type="button"
      {...withClass(menu.item, props)}
      onClick={(event) => {
        onClick?.(event);
        event.currentTarget.closest<HTMLElement>(':popover-open')?.hidePopover();
      }}
    />
  );
};
