import { css, recipe } from 'flair';
import { t } from './theme.js';

// A native <progress>: with a value it is determinate, without one the
// browser reports :indeterminate and the bar sweeps. The fill is the accent
// as readable text, so even a white or black tint stands out from the track.
const base = css`
  appearance: none;
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  border: 0;
  border-radius: ${t.radius};
  overflow: hidden;
  background: ${t.color.accentSoft};
  color: ${t.color.accentText};

  &::-webkit-progress-bar {
    background: transparent;
  }

  &::-webkit-progress-value {
    background: ${t.color.accentText};
    transition: inline-size ${t.duration};
  }

  &::-moz-progress-bar {
    background: ${t.color.accentText};
  }

  &:indeterminate {
    background:
      linear-gradient(90deg, transparent, ${t.color.accentText} 30% 50%, transparent 80%) no-repeat 0 0 / 40% 100%,
      ${t.color.accentSoft};
    animation: hui-sweep 1.2s linear infinite;
  }

  &:indeterminate::-webkit-progress-bar {
    background: transparent;
  }

  &:indeterminate::-moz-progress-bar {
    background: transparent;
  }

  @media (prefers-reduced-motion: reduce) {
    &:indeterminate {
      animation: none;
      background-position: 50% 0, 0 0;
    }
  }
`;

// Keyframes cannot nest in a rule, so the sweep is global and namespaced.
css.global`
  @keyframes hui-sweep {
    from {
      background-position: -60% 0, 0 0;
    }
    to {
      background-position: 160% 0, 0 0;
    }
  }
`;

const size = {
  sm: css`height: 4px;`,
  md: css`height: 8px;`,
};

/**
 * For `<progress>`. Give it `value` and `max` when the amount is known, and
 * leave `value` out while it is not. Label it, and mark the region it
 * loads with `aria-busy="true"` until it is done.
 */
export const progress = recipe({ base, variants: { size }, defaultVariants: { size: 'md' } });
