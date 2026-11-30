import { css } from 'flair';
import { t } from 'hacker-ui';
import { Anchor } from 'hacker-ui/react';
import { sections } from './sections';

const root = css`
  display: grid;
  gap: ${t.space[3]};
`;

const label = css`
  margin: 0;
  color: ${t.color.muted};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
`;

const links = css`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: ${t.space[2]} ${t.space[6]};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export function Contents() {
  return (
    <nav className={root} aria-labelledby="contents-title">
      <h2 id="contents-title" className={label}>
        Components
      </h2>
      <ul className={links}>
        {sections.map(({ id, title }) => (
          <li key={id}>
            <Anchor href={`#${id}`}>{title}</Anchor>
          </li>
        ))}
      </ul>
    </nav>
  );
}
