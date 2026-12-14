import { css } from 'flair';
import { target } from './target.js';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

const remove = css`
  display: inline-grid;
  place-content: center;
  width: 16px;
  height: 16px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background-color ${t.duration};

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    background: currentColor;
    mask: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'><path d='M1 1l6 6M7 1 1 7' stroke='black' stroke-width='1.5'/></svg>") no-repeat center / contain;
  }

  &:hover {
    background: ${t.color.accentSoftActive};
  }

  &:focus-visible {
    outline-offset: 0;
  }
`;

const root = css`
  display: inline-flex;
  align-items: center;
  gap: ${t.space[1]};
  box-sizing: border-box;
  height: 24px;
  margin: 0;
  padding: 0 10px;
  border: 0;
  border-radius: 12px;
  background: ${t.color.accentSoft};
  color: ${t.color.accentText};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
  transition-property: background-color, opacity;
  transition-duration: ${t.duration};

  &:is(button, a) {
    cursor: pointer;

    &:hover {
      background: ${t.color.accentSoftActive};
    }
  }

  &[aria-pressed='true'] {
    background: ${t.color.accent};
    color: ${t.color.onAccent};

    &:hover {
      background: ${t.color.accentHover};
    }
  }

  &:has(> .${remove}) {
    padding-right: 4px;
  }

  &:disabled {
    opacity: 0.45;
    pointer-events: none;
  }
`;

/**
 * A small label. `root` works on `<span>`, and on `<button>` or `<a>` to make
 * it clickable. Put a `remove` button with an `aria-label` inside to make it removable.
 */
export const chip = slotRecipe({
  slots: ['root', 'remove'],
  base: { root, remove: `${target} ${remove}` },
});
