import { css } from 'flair';
import { t } from 'hacker-ui';
import { Anchor, Button, Segmented } from 'hacker-ui/react';
import { useState } from 'react';
import { MenuIcon, Monitor, Moon, Sun } from './icons';
import { presets, setPrefs, usePrefs, type Prefs } from './store';
import { display, eyebrow, extrude } from './theme';

const bar = css`
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: ${t.space[3]} ${t.space[5]};
  min-height: 60px;
  padding: ${t.space[2]} ${t.space[10]};
  border-bottom: 1.5px solid ${t.color.text};
  background: ${t.color.surface};
  color: ${t.color.text};

  @media (width < 1024px) {
    gap: ${t.space[2]};
    padding: ${t.space[2]} ${t.space[4]};
  }
`;

const mark = css`
  flex: none;
  color: ${t.color.text};
  font-size: 26px;
  text-decoration: none;

  @media (width >= 1024px) {
    display: none;
  }

  @media (width < 560px) {
    display: none;
  }
`;

const group = css`
  display: flex;
  align-items: center;
  gap: ${t.space[2]} ${t.space[3]};
  min-width: 0;
`;

const tintGroup = css`
  flex: 1 1 auto;
`;

const fixed = css`
  flex: none;
`;

const groupLabel = css`
  @media (width < 1280px) {
    display: none;
  }
`;

// The presets scroll sideways on a phone rather than wrap.
const swatches = css`
  display: flex;
  gap: 2px;
  min-width: 0;
  margin: -6px 0;
  padding: 6px 4px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

// A cut-corner chip of color. The button stays square so its focus ring is
// not cut; the corners are cut on the color inside.
export const swatch = css`
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  margin: 0;
  padding: 4px;
  border: 0;
  border-radius: ${t.radius};
  background: transparent;
  cursor: pointer;

  & > i {
    display: block;
    width: 100%;
    height: 100%;
    clip-path: polygon(7px 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%, 0 7px);
    transition-property: transform, filter;
    transition-duration: ${t.duration};
  }

  &:hover > i,
  &:focus-visible > i {
    transform: translate(-2px, -2px);
  }

  &::after {
    content: '';
    position: absolute;
    inset: auto 6px 0;
    height: 3px;
    background: ${t.color.text};
    transform: scaleX(0);
    transition: transform ${t.duration};
  }

  &[aria-pressed='true']::after {
    transform: none;
  }
`;

const shadowed = css`
  filter: drop-shadow(3px 3px 0 ${t.color.text});
`;

const picker = css`
  flex: none;
  box-sizing: border-box;
  width: 36px;
  height: 36px;
  margin: 0;
  padding: 4px;
  border: 1.5px dashed ${t.color.lineStrong};
  border-radius: ${t.radius};
  background: ${t.color.surface};
  cursor: pointer;

  &::-webkit-color-swatch-wrapper {
    padding: 0;
  }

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

const schemeText = css`
  @media (width < 1024px) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const iconic = css`
  & svg {
    flex: none;
    width: 16px;
    height: 16px;
  }
`;

const links = css`
  display: flex;
  gap: ${t.space[4]};
  margin-inline-start: auto;
  font-size: ${t.type.small};
  white-space: nowrap;

  @media (width < 1180px) {
    display: none;
  }
`;

const menuButton = css`
  flex: none;
  margin-inline-start: auto;

  @media (width >= 1024px) {
    display: none;
  }
`;

const schemes: { value: Prefs['scheme']; label: string; Icon: typeof Monitor }[] = [
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
];

/** A swatch's color as paint: the ink is the page's text color, the rest are themselves. */
export const paint = (color: string | null) => color ?? t.color.text;

/** The sticky bar: tint presets, any color, the scheme, and the menu on small screens. */
export function Toolbar({ onMenu }: { onMenu: () => void }) {
  const { tint, scheme } = usePrefs();
  const [custom, setCustom] = useState(() =>
    tint && /^#[0-9a-f]{6}$/i.test(tint) && !presets.some(({ color }) => color === tint) ? tint : '#2f6f73',
  );

  return (
    <div className={bar} data-toolbar>
      <a href="#top" className={`${display} ${extrude} ${mark}`} aria-label="HackerUI, top of the page">
        Hacker UI
      </a>
      <div className={`${group} ${tintGroup}`} role="group" aria-label="Tint">
        <span className={`${eyebrow} ${groupLabel}`} aria-hidden="true">
          Tint
        </span>
        <div className={swatches}>
          {presets.map(({ name, color }) => (
            <button
              key={name}
              type="button"
              className={swatch}
              aria-label={name}
              aria-pressed={tint === color}
              title={name}
              onClick={() => setPrefs({ tint: color })}
            >
              <i className={shadowed} style={{ background: paint(color) }} />
            </button>
          ))}
        </div>
        <input
          className={picker}
          type="color"
          aria-label="Any color"
          title="Any color"
          value={custom}
          onChange={(event) => {
            setCustom(event.target.value);
            setPrefs({ tint: event.target.value });
          }}
        />
      </div>
      <div className={`${group} ${fixed}`}>
        <span className={`${eyebrow} ${groupLabel}`} id="scheme-label">
          Scheme
        </span>
        <Segmented
          size="sm"
          name="scheme"
          value={scheme}
          onValueChange={(value) => setPrefs({ scheme: value as Prefs['scheme'] })}
          aria-label="Color scheme"
          className={iconic}
        >
          {schemes.map(({ value, label, Icon }) => (
            <Segmented.Option key={value} value={value}>
              <Icon />
              <span className={schemeText}>{label}</span>
            </Segmented.Option>
          ))}
        </Segmented>
      </div>
      <p className={links}>
        <Anchor href="https://github.com/ricokahler/hacker-ui">GitHub</Anchor>
        <Anchor href="https://hacker-ui.netlify.app/flair/">Flair</Anchor>
      </p>
      <Button variant="ghost" icon className={menuButton} aria-label="Menu" onClick={onMenu}>
        <MenuIcon />
      </Button>
    </div>
  );
}
