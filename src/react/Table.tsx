import type { ComponentProps } from 'react';
import { table, type TableOptions } from '../table.js';
import { withClass, type Tinted } from './withClass.js';

/** Its children go in a native `<table>`; the other props go on the scrolling `<div>` around it. */
export function Table({ striped, children, ...props }: ComponentProps<'div'> & TableOptions & Tinted) {
  return (
    <div {...withClass(table({ striped }), props)}>
      <table>{children}</table>
    </div>
  );
}
