import { css } from 'flair';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

const root = css`
  position: relative;
  display: inline-flex;
`;

const tip = css`
  position: absolute;
  bottom: calc(100% + ${t.space[2]});
  left: 50%;
  z-index: 1;
  width: max-content;
  max-width: 240px;
  padding: ${t.space[1]} ${t.space[2]};
  border-radius: ${t.radius};
  background: ${t.color.text};
  color: ${t.color.surface};
  font-size: ${t.type.small};
  line-height: ${t.leading.tight};
  translate: -50% 0;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition-property: opacity, visibility;
  transition-duration: ${t.duration};

  .${root}:hover > &,
  .${root}:has(:focus-visible) > & {
    opacity: 1;
    visibility: visible;
  }
`;

/**
 * A hint above a control, shown on hover and on keyboard focus. `root` wraps
 * the control and the `tip` (`role="tooltip"`); point the control's
 * `aria-describedby` at the tip. An icon button still needs its own `aria-label`.
 */
export const tooltip = slotRecipe({
  slots: ['root', 'tip'],
  base: { root, tip },
});
