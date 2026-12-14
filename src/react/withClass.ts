import type { CSSProperties } from 'react';
import { tint } from '../theme.js';

export type Tinted = {
  /** Any CSS color. It becomes the accent here and every accent token follows it. */
  color?: string;
};

type Styled = Tinted & { className?: string; style?: CSSProperties };

/** A component's class, then the tint when there is a `color`, then the caller's `className`. */
export function withClass<P extends Styled>(own: string, { color, className, style, ...props }: P) {
  return {
    ...props,
    className: [own, color && tint, className].filter(Boolean).join(' '),
    style: color ? ({ ...style, '--tint': color } as CSSProperties) : style,
  };
}
