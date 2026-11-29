import { css } from 'flair';
import { t } from './theme.js';

/** The box shared by text inputs, text areas and selects. */
export const input = css`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  border: 1px solid ${t.color.lineStrong};
  border-radius: ${t.radius};
  background-color: ${t.color.surface};
  color: ${t.color.text};
  font: inherit;
  transition-property: border-color, opacity;
  transition-duration: ${t.duration};

  &::placeholder {
    color: ${t.color.muted};
    opacity: 1;
  }

  &:hover {
    border-color: ${t.color.text};
  }

  &:focus-visible {
    border-color: ${t.color.accentText};
  }

  &[readonly] {
    border-color: ${t.color.line};
    background-color: ${t.color.sunken};
  }

  &:user-invalid,
  &[aria-invalid='true'] {
    border-color: ${t.color.danger};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  /* iOS zooms into fields set below 16px. */
  @media (pointer: coarse) {
    font-size: max(16px, 1em);
  }
`;

export const inputSizes = {
  sm: css`
    height: ${t.control.sm};
    padding: 0 ${t.space[2]};
    font-size: ${t.type.small};
  `,
  md: css`
    height: ${t.control.md};
    padding: 0 ${t.space[3]};
  `,
  lg: css`
    height: ${t.control.lg};
    padding: 0 ${t.space[4]};
  `,
};
