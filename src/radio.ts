import { css } from 'flair';
import { choice } from './choice.js';
import { target } from './target.js';
import { recipe } from './recipe.js';
import { t } from './theme.js';

const dot = css`
  appearance: none;
  flex: none;
  display: inline-grid;
  place-content: center;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  margin: 0;
  border: 1px solid ${t.color.lineStrong};
  border-radius: 50%;
  background: ${t.color.surface};
  cursor: pointer;
  transition-property: background-color, border-color, opacity;
  transition-duration: ${t.duration};

  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${t.color.onAccent};
    scale: 0;
    transition: scale ${t.duration};
  }

  &:hover {
    border-color: ${t.color.text};
  }

  &:checked {
    border-color: ${t.color.accent};
    background: ${t.color.accent};

    &::before {
      scale: 1;
    }
  }

  &:user-invalid,
  &[aria-invalid='true'] {
    border-color: ${t.color.danger};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

/** For `<input type="radio">`. Inside a `<label>` it lines up with the label's text. */
export const radio = recipe({ base: `${target} ${choice} ${dot}` });
