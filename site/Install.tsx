import { css } from 'flair';
import { t } from 'hacker-ui';
import { Anchor } from 'hacker-ui/react';
import { Code } from './Code';
import { heading } from './Section';

const root = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[4]};
  scroll-margin-top: ${t.space[6]};

  & > p {
    max-width: 64ch;
    margin: 0;
  }

  & > pre + p {
    margin-top: ${t.space[2]};
  }

  & p > code {
    font: ${t.type.small} ${t.font.mono};
  }
`;

const libs = `{ "flair": { "libs": ["hacker-ui"] } }`;

const anyFramework = `import { button } from 'hacker-ui';

<button class={button({ variant: 'ghost', size: 'sm' })}>Cancel</button>`;

const react = `import { Button } from 'hacker-ui/react';

<Button variant="filled" color="tomato">Save</Button>`;

const tinted = `<section class="hui-tint" style="--tint: tomato">…</section>`;

export function Install() {
  return (
    <section id="install" className={root} aria-labelledby="install-title">
      <h2 id="install-title" className={heading}>
        Install
      </h2>
      <p>
        HackerUI 1.0 is in development and not on npm yet. It is built on{' '}
        <Anchor href="https://github.com/ricokahler/flair">Flair 1.0</Anchor>, a build-time style system that is not on
        npm yet either. Once both are published:
      </p>
      <Code>npm install hacker-ui flair</Code>
      <p>
        Flair compiles HackerUI’s styles and yours into one stylesheet. Set up Flair for your build tool, then name
        HackerUI as a library in <code>package.json</code>:
      </p>
      <Code>{libs}</Code>
      <p>Then use a class string in any framework:</p>
      <Code>{anyFramework}</Code>
      <p>Or the typed React components:</p>
      <Code>{react}</Code>
      <p>
        To give part of a page its own accent, put the tint class on it and set <code>--tint</code> to any color:
      </p>
      <Code>{tinted}</Code>
    </section>
  );
}
