import { css } from 'flair';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

const root = css`
  display: flex;
  flex-direction: column;
  gap: ${t.space[2]};
  min-width: 0;
  border: 0;
  margin: 0;
  padding: 0;
`;

// A required control gets a mark after its label. The mark is decoration:
// screen readers hear "required" from the control itself.
const label = css`
  color: ${t.color.text};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;

  .${root}:has(:required) > &::after {
    content: ' *' / '';
    color: ${t.color.danger};
  }
`;

const hint = css`
  margin: 0;
  color: ${t.color.muted};
  font-size: ${t.type.small};
  line-height: ${t.leading.tight};
`;

// The error shows only while its field is invalid: after the user has
// interacted (:user-invalid), or when the app sets aria-invalid. The app
// writes the words; the platform decides when they show.
const error = css`
  display: flex;
  gap: ${t.space[2]};
  margin: 0;
  color: ${t.color.danger};
  font-size: ${t.type.small};
  font-weight: 600;
  line-height: ${t.leading.tight};

  &::before {
    content: '';
    flex: none;
    width: 14px;
    height: 14px;
    margin-top: 1px;
    background: currentColor;
    mask: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'><circle cx='7' cy='7' r='6.25' fill='none' stroke='black' stroke-width='1.5'/><path d='M7 3.5v4.5M7 9.5v1.5' stroke='black' stroke-width='1.5'/></svg>") no-repeat center / contain;
  }

  .${root}:not(:has(:user-invalid, [aria-invalid='true'])) > & {
    display: none;
  }
`;

/**
 * A label, a control, a hint and an error. Put them on a `<div>` (or a
 * `<fieldset>` for a group, with a `<legend>` as the label). Point the
 * control's `aria-describedby` at the hint and the error, and set
 * `aria-invalid` when the app finds an error; `:user-invalid` covers native
 * validation. The error part is hidden while the field is valid.
 */
export const field = slotRecipe({
  slots: ['root', 'label', 'hint', 'error'],
  base: { root, label, hint, error },
});
