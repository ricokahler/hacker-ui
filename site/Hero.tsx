import { css } from 'flair';
import { button, t, textInput } from 'hacker-ui';
import { Alert, Button, Chip, Field, Progress, Segmented, TextInput } from 'hacker-ui/react';
import { useEffect, useRef, useState } from 'react';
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
  min-width: 0;
`;

// The wordmark's size is the unit of everything in it, the strip included.
const mark = css`
  position: relative;
  margin: 0 0 ${t.space[2]};
  font-size: clamp(96px, 29vw, 196px);

  @media (width >= 1180px) {
    font-size: clamp(132px, 11.5vw, 184px);
  }
`;

const wordmark = css`
  margin: 0;
  color: ${t.color.text};
  font-size: 1em;
  line-height: 0.88;

  & > span {
    display: block;
  }

  & > span + span {
    margin-top: 0.08em;
    color: ${t.color.accentText};
  }
`;

// Beside UI: a slanted strip of inks, cut at the corners like color2k's
// swatches. Each one is a button that tints the page.
const strip = css`
  position: absolute;
  bottom: 0.03em;
  left: 0.98em;
  display: flex;
  gap: 0.035em;
  width: min(3.9em, calc(100% - 1.04em));
  height: 0.74em;

  /* On a phone eight slivers would be too thin to tap: two rows of four. */
  @media (width < 640px) {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(0, 1fr));
    gap: 0.05em 0.06em;
  }
`;

const ink = css`
  position: relative;
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: ${t.radius};
  background: transparent;
  cursor: pointer;
  transform: skewX(-12deg);
  transition-property: transform;
  transition-duration: ${t.duration};

  & > i {
    position: absolute;
    inset: 0;
    clip-path: polygon(0.13em 0, 100% 0, 100% calc(100% - 0.13em), calc(100% - 0.13em) 100%, 0 100%, 0 0.13em);
  }

  &:hover,
  &:focus-visible {
    transform: skewX(-12deg) translateY(-0.06em);
  }

  &[aria-pressed='true'] {
    transform: skewX(-12deg) translateY(-0.1em);
  }

  &[aria-pressed='true']::after {
    content: '';
    position: absolute;
    inset: auto 0 -0.07em;
    height: 0.03em;
    min-height: 3px;
    background: ${t.color.text};
  }
`;

const inkShadow = css`
  filter: drop-shadow(0.03em 0.03em 0 ${t.color.text});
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

// The specimen: a small working flow under the chosen color.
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

const head = css`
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

const row = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${t.space[3]};
`;

const meter = css`
  display: flex;
  align-items: center;
  gap: ${t.space[3]};

  & > progress {
    flex: 1;
    min-width: 0;
  }
`;

const { components, css: cssBytes, js } = __FACTS__;
const kB = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`;
const sizes = textInput.variantKeys.size as readonly Prefs['size'][];

type Phase = 'idle' | 'building' | 'live' | 'preview' | 'cancelled';

const chips: Record<Phase, [string, string | undefined]> = {
  idle: ['Idle', undefined],
  building: ['Building', t.color.warning],
  live: ['Live', t.color.success],
  preview: ['Preview', t.color.info],
  cancelled: ['Cancelled', t.color.danger],
};

const validBranch = (branch: string) => /^[\w./-]+$/.test(branch.trim());

/** Ship a build, on this page only: a name to check, progress, a status, and a way to stop. */
function Specimen() {
  const { tint, size } = usePrefs();
  const [branch, setBranch] = useState('main');
  const [error, setError] = useState<string>();
  const [phase, setPhase] = useState<Phase>('idle');
  const [done, setDone] = useState(0);
  const [shipped, setShipped] = useState('main');
  const timer = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const deploy = useRef<HTMLButtonElement>(null);
  useEffect(() => () => clearInterval(timer.current), []);

  // Focus moves after the render that shows the new state, so the field it
  // lands on already carries its error and aria-invalid.
  const focus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    focus.current?.focus();
    focus.current = null;
  });

  const check = () => {
    if (validBranch(branch)) return true;
    setError('Name a branch: letters, digits, dots, dashes and slashes.');
    focus.current = input.current;
    return false;
  };

  const start = () => {
    if (phase === 'building' || !check()) return;
    setShipped(branch.trim());
    setPhase('building');
    setDone(0);
    clearInterval(timer.current);
    let value = 0;
    timer.current = window.setInterval(() => {
      value = Math.min(100, value + 10);
      setDone(value);
      if (value === 100) {
        clearInterval(timer.current);
        setPhase('live');
      }
    }, 110);
  };

  const cancel = () => {
    clearInterval(timer.current);
    setPhase('cancelled');
    // The Cancel button goes inert; the next step starts from Deploy.
    focus.current = deploy.current;
  };

  const [chip, color] = chips[phase];

  return (
    <section className={specimen} aria-labelledby="specimen-title" data-specimen>
      <div className={head}>
        <p className={eyebrow} id="specimen-title">
          Specimen · ship a build, locally
        </p>
        <p className={`${display} ${current}`}>{tintName(tint)}</p>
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
        <Chip color={color} data-phase={phase}>
          {chip}
        </Chip>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          start();
        }}
        noValidate
      >
        <Field label="Branch" hint="Nothing leaves this page." error={error}>
          <TextInput
            ref={input}
            name="branch"
            size={size}
            value={branch}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setBranch(event.target.value);
              if (error && validBranch(event.target.value)) setError(undefined);
            }}
          />
        </Field>
      </form>
      <div className={row}>
        <Button ref={deploy} variant="filled" size={size} onClick={start} aria-disabled={phase === 'building' || undefined}>
          Deploy
        </Button>
        <Button
          size={size}
          onClick={() => {
            if (phase === 'building' || !check()) return;
            setShipped(branch.trim());
            setPhase('preview');
          }}
          aria-disabled={phase === 'building' || undefined}
        >
          Preview
        </Button>
        <Button variant="ghost" size={size} onClick={cancel} disabled={phase !== 'building'}>
          Cancel
        </Button>
      </div>
      {phase !== 'preview' && (
        <div className={meter} aria-busy={phase === 'building'} data-meter>
          <Progress value={phase === 'idle' ? 0 : done} max={100} aria-label="Deploy progress" />
          <span className={eyebrow}>{phase === 'idle' ? '0' : done}%</span>
        </div>
      )}
      {phase === 'live' && (
        <Alert tone="success" data-hero-status="live">
          <Alert.Title>{shipped} is live</Alert.Title>
          <p>On this page only: the build was simulated and nothing was sent.</p>
        </Alert>
      )}
      {phase === 'preview' && (
        <Alert data-hero-status="preview">
          <Alert.Title>Preview ready</Alert.Title>
          <p>A preview of {shipped}, built in this browser.</p>
        </Alert>
      )}
      {phase === 'cancelled' && (
        <Alert tone="warning" data-hero-status="cancelled">
          <Alert.Title>Deploy cancelled</Alert.Title>
          <p>
            Stopped at {done}%. {shipped} was not deployed.
          </p>
        </Alert>
      )}
    </section>
  );
}

export function Hero() {
  const { tint } = usePrefs();
  return (
    <header id="top" className={root} data-nav>
      <div className={intro}>
        <p className={eyebrow}>Design system · 1.0 alpha · Built on Flair</p>
        <div className={mark}>
          <h1 className={`${display} ${extrude} ${wordmark}`} aria-label="HackerUI">
            <span aria-hidden="true">Hacker</span>
            <span aria-hidden="true">UI</span>
          </h1>
          <div className={strip} role="group" aria-label="Tint presets">
            {presets.map(({ name, color }) => (
              <button
                key={name}
                type="button"
                className={`${ink} ${inkShadow}`}
                aria-label={name}
                aria-pressed={tint === color}
                title={name}
                onClick={() => setPrefs({ tint: color })}
              >
                <i style={{ background: paint(color) }} />
              </button>
            ))}
          </div>
        </div>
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
      <Specimen />
    </header>
  );
}
