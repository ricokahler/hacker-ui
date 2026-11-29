import { css } from 'flair';
import { dark, light, t, tint } from 'hacker-ui';
import { Button } from 'hacker-ui/react';
import { useEffect, useState } from 'react';
import { Check } from './icons';

const accents = [
  { name: 'Ink', color: undefined },
  { name: 'Tomato', color: 'tomato' },
  { name: 'Cobalt', color: '#0047ab' },
  { name: 'Jade', color: '#00a36c' },
  { name: 'Violet', color: '#7c3aed' },
  { name: 'Yellow', color: '#ffff00' },
];

const schemes = [
  { name: 'Light', className: light },
  { name: 'Dark', className: dark },
  { name: 'System', className: '' },
];

const strip = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${t.space[5]} ${t.space[10]};
  padding: ${t.space[4]} ${t.space[5]};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};

  @media (width < 640px) {
    padding: ${t.space[4]};
  }
`;

const group = css`
  display: grid;
  gap: ${t.space[3]};
  margin: 0;
  padding: 0;
  border: 0;
`;

const legend = css`
  padding: 0;
  margin-bottom: ${t.space[3]};
  color: ${t.color.muted};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
`;

const controls = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${t.space[2]};
`;

const swatch = css`
  &[aria-pressed='false'] > svg {
    visibility: hidden;
  }
`;

const picker = css`
  box-sizing: border-box;
  width: ${t.control.sm};
  height: ${t.control.sm};
  margin: 0 0 0 ${t.space[2]};
  padding: 2px;
  border: 1px solid ${t.color.lineStrong};
  border-radius: ${t.radius};
  background: ${t.color.surface};
  cursor: pointer;

  &::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  /* Each engine drops a selector list with a pseudo-element it does not know. */
  &::-webkit-color-swatch {
    border: 0;
    border-radius: 1px;
  }

  &::-moz-color-swatch {
    border: 0;
    border-radius: 1px;
  }

  &:hover {
    border-color: ${t.color.text};
  }
`;

const segments = css`
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};
`;

/** Sets the tint and the color scheme on `<html>`, so they theme the whole page. */
export function ThemeStrip() {
  const [accent, setAccent] = useState<string>();
  const [custom, setCustom] = useState('#2f6f73');
  const [scheme, setScheme] = useState('');

  useEffect(() => {
    const html = document.documentElement;
    html.className = [scheme, accent && tint].filter(Boolean).join(' ');
    if (accent) html.style.setProperty('--tint', accent);
    else html.style.removeProperty('--tint');
  }, [accent, scheme]);

  return (
    <div className={strip}>
      <fieldset className={group}>
        <legend className={legend}>Accent</legend>
        <div className={controls}>
          {accents.map(({ name, color }) => (
            <Button
              key={name}
              className={swatch}
              variant="filled"
              size="sm"
              icon
              // The ink swatch keeps the ink even when the page has a tint.
              color={color ?? t.color.text}
              aria-label={name}
              aria-pressed={accent === color}
              title={name}
              onClick={() => setAccent(color)}
            >
              <Check />
            </Button>
          ))}
          <input
            className={picker}
            type="color"
            aria-label="Any color"
            title="Any color"
            value={custom}
            onChange={(event) => {
              setCustom(event.target.value);
              setAccent(event.target.value);
            }}
          />
        </div>
      </fieldset>
      <fieldset className={group}>
        <legend className={legend}>Scheme</legend>
        <div className={segments}>
          {schemes.map(({ name, className }) => (
            <Button
              key={name}
              variant={scheme === className ? 'filled' : 'ghost'}
              size="sm"
              aria-pressed={scheme === className}
              onClick={() => setScheme(className)}
            >
              {name}
            </Button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
