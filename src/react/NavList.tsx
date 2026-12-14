import { createContext, use, type ComponentProps } from 'react';
import { navList } from '../navList.js';
import type { RecipeVariants } from '../recipe.js';
import { withClass, type Tinted } from './withClass.js';

type Orientation = RecipeVariants<typeof navList>;

const OrientationContext = createContext<Orientation>({});

/** A `<nav>`. Label it with `aria-label` when the page has more than one. */
export function NavList({ orientation, ...props }: ComponentProps<'nav'> & Orientation & Tinted) {
  return (
    <OrientationContext value={{ orientation }}>
      <nav {...withClass(navList({ orientation }).root, props)} />
    </OrientationContext>
  );
}

/** Names a group. Point the group's list at it with `aria-labelledby`. */
NavList.Heading = function Heading(props: ComponentProps<'p'> & Tinted) {
  return <p {...withClass(navList().heading, props)} />;
};

NavList.List = function List(props: ComponentProps<'ul'> & Tinted) {
  return <ul {...withClass(navList(use(OrientationContext)).list, props)} />;
};

/**
 * An `<a>` in its own `<li>`. `current` marks where the user is: `"page"`
 * for a page, `"location"` for a section of this one.
 */
NavList.Link = function Link({
  current,
  ...props
}: ComponentProps<'a'> & Tinted & { current?: boolean | 'page' | 'location' | 'step' }) {
  return (
    <li>
      <a aria-current={current || undefined} {...withClass(navList(use(OrientationContext)).link, props)} />
    </li>
  );
};
