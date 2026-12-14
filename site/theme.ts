import { css, mix } from 'flair';
import { t } from 'hacker-ui';

/**
 * The site's own paper and ink. It is a layer over HackerUI's one theme, so
 * the library keeps a single token source and every component on the page
 * follows it: warm paper in light, warm black in dark. index.html puts it on
 * <html> before first paint.
 */
export const paper = t.layer('site-paper', {
  color: {
    surface: 'light-dark(#f6f1e6, #14120e)',
    raised: 'light-dark(#ffffff, #1e1b16)',
    sunken: 'light-dark(#f1ebdf, #0c0b08)',
    line: 'light-dark(#dcd2bd, #332e26)',
    lineStrong: 'light-dark(#857b6a, #7a7060)',
    text: 'light-dark(#17140f, #f4efe4)',
    muted: 'light-dark(#595145, #b3aa99)',
  },
});

css.global`
  @font-face {
    font-family: 'Anton';
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url('/fonts/anton.woff2') format('woff2');
  }

  html {
    scroll-padding-top: 88px;
    -webkit-text-size-adjust: 100%;
  }

  body {
    font-size: 16px;
  }

  @media (prefers-reduced-motion: no-preference) {
    html {
      scroll-behavior: smooth;
    }
  }
`;

/** Anton, the display face: the wordmark and section titles. */
export const display = css`
  font-family: Anton, Impact, 'Arial Narrow Bold', sans-serif;
  font-weight: 400;
  letter-spacing: 0.01em;
  line-height: 0.92;
  text-transform: uppercase;
`;

/** Small mono caps, for crumbs and labels. */
export const eyebrow = css`
  margin: 0;
  color: ${t.color.muted};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  line-height: ${t.leading.body};
  text-transform: uppercase;
`;

/**
 * Flat until touched: on hover or keyboard focus it lifts onto a hard
 * shadow in the accent, the way color2k's cards do.
 */
export const lift = css`
  transition-property: transform, box-shadow, filter;
  transition-duration: ${t.duration};

  &:hover,
  &:focus-visible {
    box-shadow: 3px 3px 0 ${t.color.accentText};
    transform: translate(-2px, -2px);
  }

  &:active {
    box-shadow: none;
    transform: translate(1px, 1px);
  }
`;

/** The extruded letters of the wordmark: the accent mixed toward the page. */
export const extrude = css`
  text-shadow:
    1px 1px 0 ${mix(t.color.accent, t.color.surface, 0.35)},
    2px 2px 0 ${mix(t.color.accent, t.color.surface, 0.35)},
    3px 3px 0 ${mix(t.color.accent, t.color.surface, 0.35)},
    4px 4px 0 ${mix(t.color.accent, t.color.surface, 0.35)},
    5px 5px 0 ${mix(t.color.accent, t.color.surface, 0.35)},
    6px 6px 0 ${mix(t.color.accent, t.color.surface, 0.35)};
`;

/** Visually hidden, still read. */
export const sr = css`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
