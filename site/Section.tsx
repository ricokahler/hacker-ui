import { css } from 'flair';
import { t } from 'hacker-ui';
import type { ReactNode } from 'react';
import { Code } from './Code';
import { snippet } from './snippet';

const root = css`
  scroll-margin-top: ${t.space[6]};
`;

export const heading = css`
  margin: 0;
  font-size: ${t.type.heading};
  font-weight: 650;
  letter-spacing: -0.01em;
  line-height: ${t.leading.tight};
`;

const summary = css`
  max-width: 64ch;
  margin: ${t.space[2]} 0 0;
  color: ${t.color.muted};
`;

const demo = css`
  margin-top: ${t.space[6]};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius} ${t.radius} 0 0;
`;

const code = css`
  border-top: 0;
  border-radius: 0 0 ${t.radius} ${t.radius};
`;

// On wide screens the caption sits beside the examples, on the first baseline.
const row = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[4]};
  padding: ${t.space[6]};

  & + & {
    border-top: 1px solid ${t.color.line};
  }

  @media (width >= 720px) {
    grid-template-columns: 128px minmax(0, 1fr);
    align-items: baseline;
    gap: ${t.space[6]};
  }

  @media (width < 640px) {
    padding: ${t.space[5]} ${t.space[4]};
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

const layouts = {
  inline: css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${t.space[3]} ${t.space[4]};
  `,
  columns: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
    align-items: start;
    gap: ${t.space[5]} ${t.space[6]};
  `,
  stack: css`
    display: grid;
    gap: ${t.space[3]};
    justify-items: start;
    max-width: 360px;
  `,
  block: css`
    display: block;
    min-width: 0;

    & > p {
      margin: 0;
    }
  `,
};

export type Layout = keyof typeof layouts;

export function Row({ label: text, layout = 'inline', children }: { label: string; layout?: Layout; children: ReactNode }) {
  return (
    <div className={row}>
      <p className={label}>{text}</p>
      <div className={layouts[layout]}>{children}</div>
    </div>
  );
}

export type SectionProps = { id: string; title: string; summary: string; code: string; children: ReactNode };

/** One component: what it is, live examples of its variants and states, and the code of the first one. */
export function Section({ id, title, summary: text, code: source, children }: SectionProps) {
  return (
    <section id={id} className={root} aria-labelledby={`${id}-title`} data-component>
      <h2 id={`${id}-title`} className={heading}>
        {title}
      </h2>
      <p className={summary}>{text}</p>
      <div className={demo} data-demo>
        {children}
      </div>
      <Code className={code}>{snippet(source)}</Code>
    </section>
  );
}
