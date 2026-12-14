import { css } from 'flair';
import { t } from './theme.js';

/** Grows the hit area of a small control to the large control size on touch screens. */
export const target = css`
  position: relative;

  @media (pointer: coarse) {
    &::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      width: max(100%, ${t.control.lg});
      height: max(100%, ${t.control.lg});
      translate: -50% -50%;
    }
  }
`;
