import { css } from 'flair';
import { recipe } from './recipe.js';
import { t } from './theme.js';

const base = css`
  border-radius: ${t.radius};
  color: ${t.color.accentText};
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;
  transition-property: color, background-color, text-decoration-color;
  transition-duration: ${t.duration};

  &:hover {
    text-decoration-thickness: 2px;
  }

  &:active {
    background: ${t.color.accentSoft};
  }
`;

/** A text link. */
export const anchor = recipe({ base });
