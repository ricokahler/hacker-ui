import { css, theme } from 'flair';

export const t = theme({
  colorScheme: 'light dark',
  color: {
    surface: 'light-dark(#ffffff, #121214)',
    raised: 'light-dark(#ffffff, #1c1c1f)',
    sunken: 'light-dark(#f4f4f5, #0b0b0c)',
    line: 'light-dark(#e4e4e7, #2c2c30)',
    lineStrong: 'light-dark(#8b8b93, #6b6b73)',
    text: 'light-dark(#111113, #ededee)',
    muted: 'light-dark(#5c5c64, #a3a3ab)',

    // The ink is the default accent, so a page without a tint is monochrome.
    accent: '{color.text}',
    // The WCAG pick between white and black: white when the accent's
    // luminance is below 0.1791, where both give the same contrast.
    onAccent:
      'color(from {color.accent} srgb-linear clamp(0, (0.1791 - (0.2126 * r + 0.7152 * g + 0.0722 * b)) * 100000, 1) clamp(0, (0.1791 - (0.2126 * r + 0.7152 * g + 0.0722 * b)) * 100000, 1) clamp(0, (0.1791 - (0.2126 * r + 0.7152 * g + 0.0722 * b)) * 100000, 1))',
    // Clamping lightness keeps any accent readable as text on the surface:
    // dark enough on light, light enough on dark.
    accentText:
      'light-dark(oklch(from {color.accent} min(l, 0.48) c h), oklch(from {color.accent} max(l, 0.74) c h))',
    // Pressed states move lightness toward the middle, where onAccent's
    // contrast is lowest, and stop short of it so the text stays readable.
    accentHover: 'oklch(from {color.accent} calc(l * 0.8 + 0.112) c h)',
    accentActive: 'oklch(from {color.accent} calc(l * 0.65 + 0.196) c h)',
    // Washes are translucent so they work on any background.
    accentSoft: 'color-mix(in oklch, {color.accent} 12%, transparent)',
    accentSoftActive: 'color-mix(in oklch, {color.accent} 22%, transparent)',

    danger: 'light-dark(#c62a1e, #ff7b70)',
    warning: 'light-dark(#975100, #f0a73e)',
    success: 'light-dark(#167c39, #52c476)',
    info: 'light-dark(#0b5dcc, #70b4ff)',
    scrim: 'light-dark(rgb(17 17 19 / 0.4), rgb(0 0 0 / 0.64))',
  },
  font: {
    sans: 'system-ui, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    // Small mono caps: buttons, field labels, chips, table headers.
    label: '700 {type.label}/1 {font.mono}',
  },
  type: {
    label: '12px',
    small: '13px',
    body: '15px',
    title: '18px',
    heading: '24px',
    display: '40px',
  },
  leading: { tight: '1.25', body: '1.6' },
  tracking: '0.06em',
  space: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
  },
  control: { sm: '28px', md: '36px', lg: '44px' },
  radius: '2px',
  duration: '120ms',
});

// A layer changes tokens, not properties, so each scheme layer comes with a
// block that paints its element: a dark panel in a light page needs its own
// background and text color.
const paint = css`
  background: ${t.color.surface};
  color: ${t.color.text};
`;

export const dark = `${t.layer('hui-dark', { colorScheme: 'dark' })} ${paint}`;
export const light = `${t.layer('hui-light', { colorScheme: 'light' })} ${paint}`;

/** Points the accent at `--tint`, so every accent token follows a run-time color. */
export const tint = t.layer('hui-tint', { color: { accent: 'var(--tint)' } });

// A layer cannot depend on a media query, so reduced motion sets the
// duration token by its variable name.
css.global`
  body {
    margin: 0;
    background: ${t.color.surface};
    color: ${t.color.text};
    font: 400 ${t.type.body}/${t.leading.body} ${t.font.sans};
  }

  :focus-visible {
    outline: 2px solid ${t.color.accentText};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    :root {
      --duration: 0s;
    }
  }
`;
