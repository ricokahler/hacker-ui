import { css } from 'flair';
import { input } from './input.js';
import { recipe } from './recipe.js';
import { t } from './theme.js';

// Without field-sizing it is a plain textarea that the user can resize.
const area = css`
  display: block;
  min-height: calc(3lh + 2 * ${t.space[2]} + 2px);
  padding: ${t.space[2]} ${t.space[3]};
  field-sizing: content;
  resize: vertical;
`;

/** For `<textarea>`. It grows with its content. */
export const textArea = recipe({ base: `${input} ${area}` });
