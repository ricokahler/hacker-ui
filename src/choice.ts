import { css } from 'flair';
import { t } from './theme.js';

/** Lines up a checkbox or radio with the text of the `<label>` around it. */
export const choice = css`
  label:has(> &) {
    display: inline-flex;
    align-items: center;
    gap: ${t.space[2]};
    cursor: pointer;
  }

  label:has(> &:disabled) {
    color: ${t.color.muted};
    cursor: not-allowed;
  }
`;
