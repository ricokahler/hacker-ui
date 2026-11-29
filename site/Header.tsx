import { css } from 'flair';
import { t } from 'hacker-ui';
import { Anchor } from 'hacker-ui/react';
import { ThemeStrip } from './ThemeStrip';

const root = css`
  display: grid;
  gap: ${t.space[8]};
  padding-top: ${t.space[6]};

  @media (width < 640px) {
    gap: ${t.space[6]};
    padding-top: ${t.space[4]};
  }
`;

const top = css`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: ${t.space[2]} ${t.space[6]};
  margin-bottom: ${t.space[8]};

  @media (width < 640px) {
    margin-bottom: ${t.space[4]};
  }
`;

const label = css`
  margin: 0;
  color: ${t.color.muted};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  line-height: ${t.leading.body};
  text-transform: uppercase;
`;

const links = css`
  display: flex;
  gap: ${t.space[5]};
  margin: 0;
`;

const intro = css`
  display: grid;
  gap: ${t.space[3]};
`;

const title = css`
  margin: 0;
  font-size: ${t.type.display};
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.05;

  @media (width < 640px) {
    font-size: 34px;
  }
`;

const promise = css`
  max-width: 34ch;
  margin: 0;
  text-wrap: balance;
  color: ${t.color.muted};
  font-size: ${t.type.title};
  line-height: 1.45;
`;

const facts = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${t.space[2]} ${t.space[6]};
  margin: ${t.space[2]} 0 0;
  padding: 0;
  list-style: none;

  & b {
    margin-inline-end: 0.5em;
    color: ${t.color.text};
    text-transform: none;
  }
`;

const { components, css: cssBytes, js } = __FACTS__;
const kB = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`;

export function Header() {
  return (
    <header className={root}>
      <div className={intro}>
        <div className={top}>
          <p className={label}>Design system · 1.0 in development</p>
          <p className={links}>
            <Anchor href="https://github.com/ricokahler/hacker-ui">GitHub</Anchor>
            <Anchor href="https://github.com/ricokahler/flair">Flair</Anchor>
          </p>
        </div>
        <h1 className={title}>HackerUI</h1>
        <p className={promise}>A design system that blends in and looks good, because its brand is no brand.</p>
        <ul className={`${label} ${facts}`} aria-label="Measured from this build">
          <li>
            <b>{components}</b>components
          </li>
          <li>
            <b>{kB(cssBytes)}</b>of CSS, gzipped
          </li>
          <li>
            <b>{kB(js)}</b>of JS, gzipped; behavior needs none
          </li>
        </ul>
      </div>
      <ThemeStrip />
    </header>
  );
}
