import type { ComponentProps } from 'react';
import { emptyState } from '../emptyState.js';
import { withClass, type Tinted } from './withClass.js';

const parts = emptyState();

export function EmptyState(props: ComponentProps<'div'> & Tinted) {
  return <div {...withClass(parts.root, props)} />;
}

/** A heading: `level` picks h2 to h4 to fit the page's outline. */
EmptyState.Title = function Title({ level = 2, ...props }: ComponentProps<'h2'> & Tinted & { level?: 2 | 3 | 4 }) {
  const Heading = `h${level}` as const;
  return <Heading {...withClass(parts.title, props)} />;
};

EmptyState.Body = function Body(props: ComponentProps<'p'> & Tinted) {
  return <p {...withClass(parts.body, props)} />;
};

EmptyState.Actions = function Actions(props: ComponentProps<'div'> & Tinted) {
  return <div {...withClass(parts.actions, props)} />;
};
