import { css } from 'flair';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

const root = css`
  display: grid;
  gap: ${t.space[4]};
  min-width: 0;
`;

const heading = css`
  margin: 0 0 ${t.space[1]};
  color: ${t.color.muted};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
`;

const list = css`
  display: flex;
  margin: 0;
  padding: 0;
  list-style: none;
`;

// The current link is marked by aria-current, never by a class, so the
// screen reader hears what the eye sees.
const link = css`
  display: flex;
  align-items: center;
  gap: ${t.space[2]};
  box-sizing: border-box;
  min-height: ${t.control.sm};
  border-radius: ${t.radius};
  color: ${t.color.text};
  text-decoration: none;
  transition-property: color, background-color, border-color;
  transition-duration: ${t.duration};

  &:hover {
    background: ${t.color.accentSoft};
  }

  &[aria-current]:not([aria-current='false']) {
    color: ${t.color.accentText};
    font-weight: 650;
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  @media (pointer: coarse) {
    min-height: ${t.control.lg};
  }
`;

const orientation = {
  vertical: {
    list: css`flex-direction: column;`,
    link: css`
      padding: 0 ${t.space[3]};
      border-inline-start: 2px solid transparent;
      border-radius: 0 ${t.radius} ${t.radius} 0;

      &[aria-current]:not([aria-current='false']) {
        border-inline-start-color: ${t.color.accentText};
      }
    `,
  },
  horizontal: {
    list: css`flex-wrap: wrap; gap: ${t.space[1]};`,
    link: css`
      padding: 0 ${t.space[3]};
      border-block-end: 2px solid transparent;
      border-radius: ${t.radius} ${t.radius} 0 0;

      &[aria-current]:not([aria-current='false']) {
        border-block-end-color: ${t.color.accentText};
      }
    `,
  },
};

/**
 * Links to the places in an app or a page: `root` is the `<nav>` (label it),
 * `heading` names a group, `list` is a `<ul>` and each `link` an `<a>` in an
 * `<li>`. Mark the one the user is on with `aria-current="page"` (or
 * `"location"` for a section of one page).
 */
export const navList = slotRecipe({
  slots: ['root', 'heading', 'list', 'link'],
  base: { root, heading, list, link },
  variants: { orientation },
  defaultVariants: { orientation: 'vertical' },
});
