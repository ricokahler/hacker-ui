import { css } from 'flair';
import { t } from './theme.js';

const root = css`
  display: flex;
  flex-direction: column;
  gap: ${t.space[2]};
  min-width: 0;
`;

const label = css`
  color: ${t.color.text};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
`;

// The platform decides when a field is invalid: native validation after the
// user has interacted, or aria-invalid set by the app.
const helperText = css`
  margin: 0;
  color: ${t.color.muted};
  font-size: ${t.type.small};
  line-height: ${t.leading.tight};

  .${root}:has(:user-invalid, [aria-invalid='true']) > & {
    color: ${t.color.danger};
  }
`;

/** A label, a control and helper text, which turns into the error when the control is invalid. */
export const field = { root, label, helperText };
