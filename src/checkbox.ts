import { css } from 'flair';
import { choice } from './choice.js';
import { target } from './target.js';
import { recipe } from './recipe.js';
import { t } from './theme.js';

const box = css`
  appearance: none;
  flex: none;
  display: inline-grid;
  place-content: center;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  margin: 0;
  border: 1px solid ${t.color.lineStrong};
  border-radius: ${t.radius};
  background: ${t.color.surface};
  cursor: pointer;
  transition-property: background-color, border-color, opacity;
  transition-duration: ${t.duration};

  &::before {
    content: '';
    width: 10px;
    height: 10px;
    background: ${t.color.onAccent};
    mask: no-repeat center / contain;
    scale: 0;
    transition: scale ${t.duration};
  }

  &:hover {
    border-color: ${t.color.text};
  }

  &:checked,
  &:indeterminate {
    border-color: ${t.color.accent};
    background: ${t.color.accent};

    &::before {
      scale: 1;
    }
  }

  &:checked::before {
    mask-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><path d='M1.5 5.2 4 7.6 8.5 2.6' fill='none' stroke='black' stroke-width='1.6'/></svg>");
  }

  &:indeterminate::before {
    mask-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><path d='M2 5h6' stroke='black' stroke-width='1.6'/></svg>");
  }

  &:user-invalid,
  &[aria-invalid='true'] {
    border-color: ${t.color.danger};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  &[role='switch'] {
    justify-content: start;
    width: 32px;
    height: 18px;
    padding: 0 2px;

    &::before {
      width: 12px;
      height: 12px;
      border-radius: 1px;
      background: ${t.color.lineStrong};
      mask: none;
      scale: 1;
      transition-property: translate, background-color;
    }

    &:checked::before {
      translate: 14px 0;
      background: ${t.color.onAccent};
      mask: none;
    }
  }
`;

/**
 * For `<input type="checkbox">`. With `role="switch"` it draws a switch.
 * Inside a `<label>` it lines up with the label's text.
 */
export const checkbox = recipe({ base: `${target} ${choice} ${box}` });
