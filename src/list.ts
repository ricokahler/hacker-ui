import { css } from 'flair';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

const root = css`
  margin: 0;
  padding: 0;
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};
  list-style: none;

  & > li + li {
    border-top: 1px solid ${t.color.line};
  }
`;

const row = css`
  display: flex;
  align-items: center;
  gap: ${t.space[3]};
  box-sizing: border-box;
  width: 100%;
  min-height: ${t.space[12]};
  margin: 0;
  padding: ${t.space[2]} ${t.space[4]};
  border: 0;
  background: transparent;
  color: ${t.color.text};
  font: inherit;
  text-align: start;
  text-decoration: none;
  transition: background-color ${t.duration};

  & > svg {
    flex: none;
    width: 16px;
    height: 16px;
    color: ${t.color.muted};
  }

  &:is(a, button) {
    cursor: pointer;

    &:hover {
      background: ${t.color.accentSoft};
    }

    &:active {
      background: ${t.color.accentSoftActive};
    }
  }

  &[aria-current]:not([aria-current='false']),
  &[aria-selected='true'] {
    background: ${t.color.accentSoft};
  }

  &:focus-visible {
    outline-offset: -2px;
  }
`;

const main = css`
  flex: 1;
  min-width: 0;

  & > small {
    display: block;
    color: ${t.color.muted};
    font-size: ${t.type.small};
  }
`;

/**
 * Rows on `<ul>`. A `row` is an `<li>`, or an `<a>` or `<button>` inside one
 * to make it clickable. Its `main` part takes the free space; anything before
 * or after it is leading or trailing content.
 */
export const list = slotRecipe({
  slots: ['root', 'row', 'main'],
  base: { root, row, main },
});
