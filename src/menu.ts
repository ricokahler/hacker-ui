import { css } from 'flair';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

// Only one menu is open at a time, so its button can take one shared anchor name.
const root = css`
  display: inline-block;

  &:has(> :popover-open) > [popovertarget] {
    anchor-name: --hui-menu;
  }
`;

const list = css`
  box-sizing: border-box;
  min-width: 192px;
  margin: 0;
  padding: ${t.space[1]};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};
  background: ${t.color.raised};
  color: ${t.color.text};
  transition-property: opacity, translate;
  transition-duration: ${t.duration};

  &:popover-open {
    display: flex;
    flex-direction: column;

    @starting-style {
      opacity: 0;
      translate: 0 -4px;
    }
  }

  & > hr {
    margin: ${t.space[1]} calc(-1 * ${t.space[1]});
    border: 0;
    border-top: 1px solid ${t.color.line};
  }

  /* Without anchor positioning the menu opens where the browser puts any popover: the middle of the screen. */
  @supports (position-area: block-end) {
    inset: auto;
    margin: ${t.space[1]} 0;
    position-anchor: --hui-menu;
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, flip-inline;
  }
`;

const item = css`
  display: flex;
  align-items: center;
  gap: ${t.space[2]};
  box-sizing: border-box;
  width: 100%;
  min-height: ${t.control.md};
  margin: 0;
  padding: 0 ${t.space[3]};
  border: 0;
  border-radius: ${t.radius};
  background: transparent;
  color: ${t.color.text};
  font: inherit;
  text-align: start;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color ${t.duration};

  & > svg {
    flex: none;
    width: 16px;
    height: 16px;
    color: ${t.color.muted};
  }

  & > kbd {
    margin-inline-start: auto;
    padding-inline-start: ${t.space[6]};
    color: ${t.color.muted};
    font: ${t.font.label};
    letter-spacing: ${t.tracking};
  }

  &:hover {
    background: ${t.color.accentSoft};
  }

  &:active {
    background: ${t.color.accentSoftActive};
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  &:disabled,
  &[aria-disabled='true'] {
    opacity: 0.45;
    pointer-events: none;
  }

  @media (pointer: coarse) {
    min-height: ${t.control.lg};
  }
`;

/**
 * A popover menu. `root` holds the `<button popovertarget>` and the `list`
 * (`<div popover>`); each `item` is a `<button>` or `<a>`. Tab moves through
 * the items, Escape or a click outside closes the menu.
 */
export const menu = slotRecipe({
  slots: ['root', 'list', 'item'],
  base: { root, list, item },
});
