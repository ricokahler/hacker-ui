import { css } from 'flair';
import { target } from './target.js';
import { t } from './theme.js';

const base = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${t.space[2]};
  box-sizing: border-box;
  margin: 0;
  border: 1px solid transparent;
  border-radius: ${t.radius};
  background: transparent;
  color: ${t.color.accentText};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition-property: color, background-color, border-color, opacity;
  transition-duration: ${t.duration};

  & > svg {
    flex: none;
    width: 16px;
    height: 16px;
  }

  &:disabled,
  &[aria-disabled='true'] {
    opacity: 0.45;
    pointer-events: none;
  }
`;

const variants = {
  filled: css`
    border-color: ${t.color.accent};
    background: ${t.color.accent};
    color: ${t.color.onAccent};

    &:hover {
      border-color: ${t.color.accentHover};
      background: ${t.color.accentHover};
    }

    &:active {
      border-color: ${t.color.accentActive};
      background: ${t.color.accentActive};
    }
  `,
  outlined: css`
    border-color: ${t.color.accentText};

    &:hover {
      background: ${t.color.accentSoft};
    }

    &:active {
      background: ${t.color.accentSoftActive};
    }
  `,
  ghost: css`
    &:hover {
      background: ${t.color.accentSoft};
    }

    &:active {
      background: ${t.color.accentSoftActive};
    }
  `,
};

const sizes = {
  sm: css`
    height: ${t.control.sm};
    padding: 0 ${t.space[3]};
  `,
  md: css`
    height: ${t.control.md};
    padding: 0 ${t.space[4]};
  `,
  lg: css`
    height: ${t.control.lg};
    padding: 0 ${t.space[6]};
  `,
};

const icon = css`
  aspect-ratio: 1;
  padding: 0;
`;

export type ButtonOptions = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  /** Square, for a button that holds only an icon. Give it an `aria-label`. */
  icon?: boolean;
};

/** For `<button>` and `<a>`. */
export const button = ({ variant = 'outlined', size = 'md', icon: square = false }: ButtonOptions = {}) =>
  `${base} ${target} ${variants[variant]} ${sizes[size]}${square ? ` ${icon}` : ''}`;
