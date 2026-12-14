import { css, slotRecipe } from 'flair';
import { t } from './theme.js';

// A radio group drawn as one row of buttons. The radios stay real: arrow
// keys move the choice, the group has one tab stop, and a form submits the value.
const root = css`
  display: inline-flex;
  flex-wrap: wrap;
  box-sizing: border-box;
  max-width: 100%;
  margin: 0;
  padding: 2px;
  border: 1px solid ${t.color.lineStrong};
  border-radius: ${t.radius};
  background: ${t.color.surface};
`;

const option = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${t.space[2]};
  border-radius: ${t.radius};
  color: ${t.color.text};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition-property: color, background-color;
  transition-duration: ${t.duration};

  & > input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }

  &:hover {
    background: ${t.color.accentSoft};
  }

  &:has(> input:checked) {
    background: ${t.color.accent};
    color: ${t.color.onAccent};
  }

  &:has(> input:focus-visible) {
    outline: 2px solid ${t.color.accentText};
    outline-offset: 2px;
  }

  &:has(> input:disabled) {
    opacity: 0.45;
    cursor: not-allowed;
  }

  @media (pointer: coarse) {
    min-width: ${t.control.lg};
    min-height: ${t.control.lg};
  }
`;

const size = {
  sm: { option: css`height: calc(${t.control.sm} - 6px); padding: 0 ${t.space[2]};` },
  md: { option: css`height: calc(${t.control.md} - 6px); padding: 0 ${t.space[3]};` },
  lg: { option: css`height: calc(${t.control.lg} - 6px); padding: 0 ${t.space[4]};` },
};

/**
 * One choice out of a few, all visible. `root` is a `<div role="radiogroup">`
 * with an `aria-label` (or a `<fieldset>`); each `option` is a `<label>`
 * around an `<input type="radio">` and its text, all with one `name`.
 */
export const segmented = slotRecipe({
  slots: ['root', 'option'],
  base: { root, option },
  variants: { size },
  defaultVariants: { size: 'md' },
});
