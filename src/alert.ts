import { css } from 'flair';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

// A thick rule in the tone's color carries the tone; the text stays the
// body color on a faint wash of the tone, so it is readable in any tone.
const root = css`
  --hui-tone: ${t.color.accentText};
  display: grid;
  gap: ${t.space[1]};
  box-sizing: border-box;
  margin: 0;
  padding: ${t.space[3]} ${t.space[4]};
  border: 1px solid color-mix(in oklab, var(--hui-tone) 40%, transparent);
  border-inline-start: 4px solid var(--hui-tone);
  border-radius: ${t.radius};
  background: color-mix(in oklab, var(--hui-tone) 8%, transparent);
  color: ${t.color.text};
  font-size: ${t.type.body};
  line-height: ${t.leading.body};

  & > :is(p, ul, ol) {
    margin: 0;
  }
`;

const title = css`
  margin: 0;
  color: var(--hui-tone);
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  line-height: ${t.leading.body};
  text-transform: uppercase;
`;

const tone = {
  accent: {},
  success: { root: css`--hui-tone: ${t.color.success};` },
  warning: { root: css`--hui-tone: ${t.color.warning};` },
  danger: { root: css`--hui-tone: ${t.color.danger};` },
};

/**
 * A message about the page or a task. Use `role="status"` for news the user
 * can read when ready, and `role="alert"` only for errors that need them now.
 * `accent` follows the tint; the others keep their meaning under any tint.
 */
export const alert = slotRecipe({
  slots: ['root', 'title'],
  base: { root, title },
  variants: { tone },
  defaultVariants: { tone: 'accent' },
});
