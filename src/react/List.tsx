import type { ComponentProps } from 'react';
import { list } from '../list.js';
import { withClass, type Tinted } from './withClass.js';

export function List(props: ComponentProps<'ul'> & Tinted) {
  return <ul {...withClass(list.root, props)} />;
}

/** An `<li>`. For a clickable row, put `list.row` on an `<a>` or `<button>` inside a plain `<li>`. */
List.Row = function Row(props: ComponentProps<'li'> & Tinted) {
  return <li {...withClass(list.row, props)} />;
};

List.Main = function Main(props: ComponentProps<'span'> & Tinted) {
  return <span {...withClass(list.main, props)} />;
};
