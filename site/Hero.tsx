import { css } from 'flair';
import { button, t, textInput } from 'hacker-ui';
import { Button, Chip, Progress, Segmented, Switch, TextInput } from 'hacker-ui/react';
import { ArrowRight } from './icons';
import { presets, setPrefs, tintName, usePrefs, type Prefs } from './store';
import { display, extrude, eyebrow, lift } from './theme';
import { paint } from './Toolbar';

const root = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[10]};
  padding-top: ${t.space[12]};

  @media (width >= 1180px) {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    align-items: center;
    gap: ${t.space[12]};
    padding-top: ${t.space[12]};
  }

  @media (width < 640px) {
    gap: ${t.space[8]};
    padding-top: ${t.space[6]};
  }
`;

const intro = css`
  display: grid;
  gap: ${t.space[5]};
  align-content: end;
`;

const wordmark = css`
  margin: 0 0 ${t.space[2]};
  color: ${t.color.text};
  font-size: clamp(104px, 29vw, 196px);
  line-height: 0.88;

  & > span {
    display: block;
  }

  & > span + span {
    margin-top: 0.08em;
    color: ${t.color.accentText};
  }

  @media (width >= 1180px) {
    font-size: clamp(132px, 11.5vw, 184px);
  }
`;

const promise = css`
  max-width: 30ch;
  margin: 0;
  font-size: 22px;
  font-weight: 650;
  line-height: 1.3;
  text-wrap: balance;

  @media (width < 640px) {
    font-size: 19px;
  }
`;

const actions = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${t.space[3]};
`;

const facts = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${t.space[2]} ${t.space[6]};
  margin: 0;
  padding: 0;
  list-style: none;

  & b {
    margin-inline-end: 0.4em;
    color: ${t.color.text};
  }
`;

// The specimen: a sheet of real controls under the chosen color.
const specimen = css`
  display: grid;
  gap: ${t.space[5]};
  min-width: 0;
  padding: ${t.space[6]};
  border: 1.5px solid ${t.color.text};
  border-radius: ${t.radius};
  background: ${t.color.raised};
  color: ${t.color.text};
  box-shadow: 8px 8px 0 ${t.color.accentText};

  @media (width < 640px) {
    padding: ${t.space[4]};
    box-shadow: 5px 5px 0 ${t.color.accentText};
  }
`;

const specimenHead = css`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: ${t.space[2]};
`;

const current = css`
  margin: 0;
  font-size: 34px;
  overflow-wrap: anywhere;
`;

// Wide: four tiles a row with their names. Narrow: one ribbon of color.
const ribbon = css`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${t.space[2]};

  @media (width < 640px) {
    grid-template-columns: repeat(8, minmax(0, 1fr));
    gap: 0;
  }
`;

const tile = css`
  display: grid;
  gap: ${t.space[1]};
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: ${t.radius};
  background: transparent;
  color: ${t.color.text};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-align: start;
  text-transform: uppercase;
  cursor: pointer;

  & > i {
    display: block;
    height: 64px;
    clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px);
    transition-property: transform;
    transition-duration: ${t.duration};
  }

  &:hover > i,
  &:focus-visible > i {
    transform: translate(-3px, -3px);
  }

  &[aria-pressed='true'] > span {
    text-decoration: underline 2px;
    text-underline-offset: 4px;
  }

  @media (width < 640px) {
    & > i {
      height: 56px;
      clip-path: none;
    }

    & > span {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    &:first-child > i {
      clip-path: polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px);
    }

    &:last-child > i {
      clip-path: polygon(0 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%);
    }

    &[aria-pressed='true'] > i {
      transform: translateY(-6px);
    }
  }
`;

const tileShadow = css`
  filter: drop-shadow(3px 3px 0 ${t.color.text});

  @media (width < 640px) {
    filter: none;
  }
`;

const row = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${t.space[3]};
`;

const label = css`
  display: inline-flex;
  align-items: center;
  gap: ${t.space[2]};
`;

const join = css`
  display: flex;
  gap: ${t.space[2]};
  width: 100%;

  & > input {
    flex: 1;
    min-width: 0;
  }
`;

const { components, css: cssBytes, js } = __FACTS__;
const kB = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`;
const sizes = textInput.variantKeys.size as readonly Prefs['size'][];

export function Hero() {
  const { tint, size } = usePrefs();
  return (
    <header id="top" className={root} data-nav>
      <div className={intro}>
        <p className={eyebrow}>Design system · 1.0 in development · not on npm yet</p>
        <h1 className={`${display} ${extrude} ${wordmark}`} aria-label="HackerUI">
          <span aria-hidden="true">Hacker</span>
          <span aria-hidden="true">UI</span>
        </h1>
        <p className={promise}>
          Blends in, looks good: its brand is no brand. Pick a color and every control follows it, readable in light and
          dark.
        </p>
        <div className={actions}>
          <a className={`${button({ variant: 'filled', size: 'lg' })} ${lift}`} href="#workbench">
            Open the workbench <ArrowRight />
          </a>
          <a className={`${button({ size: 'lg' })} ${lift}`} href="#button">
            Read the reference
          </a>
        </div>
        <ul className={`${eyebrow} ${facts}`} aria-label="Measured from this build">
          <li>
            <b>{components}</b>components
          </li>
          <li>
            <b>{kB(cssBytes)}</b>CSS, gzipped
          </li>
          <li>
            <b>{kB(js)}</b>JS, gzipped
          </li>
        </ul>
      </div>

      <section className={specimen} aria-labelledby="specimen-title">
        <div className={specimenHead}>
          <p className={eyebrow} id="specimen-title">
            Specimen · pick a tint
          </p>
          <p className={`${display} ${current}`} aria-live="polite">
            {tintName(tint)}
          </p>
        </div>
        <div className={ribbon} role="group" aria-label="Tint presets">
          {presets.map(({ name, color }) => (
            <button
              key={name}
              type="button"
              className={tile}
              aria-pressed={tint === color}
              onClick={() => setPrefs({ tint: color })}
            >
              <i className={tileShadow} style={{ background: paint(color) }} />
              <span>{name}</span>
            </button>
          ))}
        </div>
        <div className={row}>
          <span className={eyebrow} id="specimen-size">
            Size
          </span>
          <Segmented
            size="sm"
            name="specimen-size"
            value={size}
            onValueChange={(value) => setPrefs({ size: value as Prefs['size'] })}
            aria-labelledby="specimen-size"
          >
            {sizes.map((key) => (
              <Segmented.Option key={key} value={key}>
                {key}
              </Segmented.Option>
            ))}
          </Segmented>
        </div>
        <div className={row}>
          <Button variant="filled" size={size}>
            Deploy
          </Button>
          <Button size={size}>Preview</Button>
          <Button variant="ghost" size={size}>
            Cancel
          </Button>
          <Chip>v1.0</Chip>
          <Chip color={t.color.success}>Passing</Chip>
        </div>
        <form className={join} onSubmit={(event) => event.preventDefault()} aria-label="Specimen form">
          <TextInput size={size} placeholder="you@example.com" aria-label="Email for the specimen" />
          <Button variant="filled" size={size} type="submit">
            Join
          </Button>
        </form>
        <div className={row}>
          <label className={label}>
            <Switch defaultChecked /> Deploy on push
          </label>
          <Progress value={64} max={100} aria-label="Build progress" style={{ flex: 1, minWidth: 120 }} />
        </div>
      </section>
    </header>
  );
}
