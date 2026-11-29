import { css } from 'flair';
import { t } from 'hacker-ui';
import { Anchor } from 'hacker-ui/react';

const root = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: ${t.space[3]} ${t.space[6]};
  padding: ${t.space[6]} 0 ${t.space[10]};
  border-top: 1px solid ${t.color.line};
  color: ${t.color.muted};
  font-size: ${t.type.small};

  & > p {
    margin: 0;
  }
`;

const links = css`
  display: flex;
  gap: ${t.space[5]};
`;

export function Footer() {
  return (
    <footer className={root}>
      <p>HackerUI is MIT licensed and built with Flair.</p>
      <p className={links}>
        <Anchor href="https://github.com/ricokahler/hacker-ui">GitHub</Anchor>
        <Anchor href="https://github.com/ricokahler/hacker-ui/blob/master/llms.txt">llms.txt</Anchor>
        <Anchor href="https://github.com/ricokahler/flair">Flair</Anchor>
      </p>
    </footer>
  );
}
