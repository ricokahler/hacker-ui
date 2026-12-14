import { css } from 'flair';
import { t } from 'hacker-ui';
import { Anchor } from 'hacker-ui/react';
import { display, extrude } from './theme';

const root = css`
  display: grid;
  gap: ${t.space[6]};
  margin-top: ${t.space[16]};
  padding: ${t.space[10]} 0 ${t.space[12]};
  border-top: 1.5px solid ${t.color.text};
  color: ${t.color.muted};
  font-size: ${t.type.small};

  & p {
    margin: 0;
    max-width: 68ch;
  }
`;

const mark = css`
  color: ${t.color.text};
  font-size: 56px;
`;

const links = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${t.space[2]} ${t.space[6]};
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: ${t.type.body};
`;

export function Footer() {
  return (
    <footer className={root}>
      <p className={`${display} ${extrude} ${mark}`} aria-hidden="true">
        Hacker UI
      </p>
      <ul className={links} aria-label="Elsewhere">
        <li>
          <Anchor href="https://github.com/ricokahler/hacker-ui">HackerUI on GitHub</Anchor>
        </li>
        <li>
          <Anchor href="/llms.txt">llms.txt</Anchor>
        </li>
        <li>
          <Anchor href="https://hacker-ui.netlify.app/flair/">Flair</Anchor>
        </li>
        <li>
          <Anchor href="https://github.com/ricokahler/flair">Flair on GitHub</Anchor>
        </li>
        <li>
          <Anchor href="https://color2k.com">color2k</Anchor>
        </li>
      </ul>
      <p>
        HackerUI is MIT licensed and styled by Flair, whose color functions come from color2k. Nothing you do on this
        page leaves your browser: no requests, no analytics, no sends. The display face is Anton, under the{' '}
        <Anchor href="/fonts/OFL.txt">SIL Open Font License</Anchor>.
      </p>
    </footer>
  );
}
