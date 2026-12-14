import { css } from 'flair';
import { input, inputSizes } from './input.js';
import { recipe, type RecipeVariants } from './recipe.js';
import { t } from './theme.js';

// Two half squares make the caret, so it follows the text color.
const caret = css`
  appearance: none;
  padding-right: ${t.space[8]};
  background-image:
    linear-gradient(45deg, transparent 50%, currentColor 50%),
    linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position:
    right 17px center,
    right 12px center;
  background-size: 5px 5px;
  background-repeat: no-repeat;
  cursor: pointer;
`;

/** For `<select>`. */
export const select = recipe({
  base: `${input} ${caret}`,
  variants: { size: inputSizes },
  defaultVariants: { size: 'md' },
});

export type SelectOptions = RecipeVariants<typeof select>;
