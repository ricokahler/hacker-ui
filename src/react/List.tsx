import type { ComponentProps } from 'react';
import { list } from '../list.js';
import { withClass, type Tinted } from './withClass.js';

const parts = list();

export function List(props: ComponentProps<'ul'> & Tinted) {
  return <ul {...withClass(parts.root, props)} />;
}

/** An `<li>`. For a clickable row, put `list().row` on an `<a>` or `<button>` inside a plain `<li>`. */
List.Row = function Row(props: ComponentProps<'li'> & Tinted) {
  return <li {...withClass(parts.row, props)} />;
};

List.Main = function Main(props: ComponentProps<'span'> & Tinted) {
  return <span {...withClass(parts.main, props)} />;
};
