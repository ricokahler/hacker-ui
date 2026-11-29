import { css } from 'flair';
import { t } from 'hacker-ui';
import { ThemeStrip } from './ThemeStrip';

const root = css`
  display: grid;
  gap: ${t.space[8]};
  padding-top: ${t.space[16]};

  @media (width < 640px) {
    gap: ${t.space[6]};
    padding-top: ${t.space[10]};
  }
`;

const intro = css`
  display: grid;
  gap: ${t.space[3]};
`;

const eyebrow = css`
  margin: 0;
  color: ${t.color.muted};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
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
  font-size: ${t.type.title};
  line-height: 1.45;
  color: ${t.color.muted};
`;

export function Header() {
  return (
    <header className={root}>
      <div className={intro}>
        <p className={eyebrow}>Design system · 1.0 in development</p>
        <h1 className={title}>HackerUI</h1>
        <p className={promise}>A design system that blends in and looks good, because its brand is no brand.</p>
      </div>
      <ThemeStrip />
    </header>
  );
}
