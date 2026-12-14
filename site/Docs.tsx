import { css } from 'flair';
import { t } from 'hacker-ui';
import { getStarted, guides, type Doc } from './docs';
import { Markdown } from './Markdown';
import { head, title } from './Section';
import { display, eyebrow } from './theme';

const root = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[5]};
`;

function DocSection({ doc, crumb, aliases }: { doc: Doc; crumb: string; aliases?: Record<string, string> }) {
  return (
    <section id={doc.id} className={root} aria-labelledby={`${doc.id}-title`} data-nav data-doc>
      <header className={head}>
        <p className={eyebrow}>{crumb}</p>
        <h2 id={`${doc.id}-title`} className={`${display} ${title}`}>
          {doc.title}
        </h2>
      </header>
      <Markdown blocks={doc.blocks} doc={doc.path} idPrefix={doc.id} aliases={aliases} />
    </section>
  );
}

/** Get Started and the guides, from docs/ at build time. A missing doc renders nothing. */
export function Docs() {
  return (
    <>
      {/* #install was the old site's install section: it lands on Get Started's Install heading. */}
      {getStarted && <DocSection doc={getStarted} crumb="Get started" aliases={{ install: 'install' }} />}
      {guides.map((doc, index) => (
        <DocSection key={doc.id} doc={doc} crumb={`Guide ${index + 1} of ${guides.length}`} />
      ))}
    </>
  );
}
