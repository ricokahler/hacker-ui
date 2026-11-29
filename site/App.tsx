import { css } from 'flair';
import { t } from 'hacker-ui';
import { Contents } from './Contents';
import { Footer } from './Footer';
import { Header } from './Header';
import { Install } from './Install';
import { Section } from './Section';
import { sections } from './sections';

const page = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[16]};
  box-sizing: border-box;
  max-width: 880px;
  margin: 0 auto;
  padding: 0 ${t.space[8]};

  @media (width < 640px) {
    gap: ${t.space[12]};
    padding: 0 ${t.space[4]};
  }
`;

const main = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[16]};

  @media (width < 640px) {
    gap: ${t.space[12]};
  }
`;

export function App() {
  return (
    <div className={page}>
      <Header />
      <Contents />
      <main className={main}>
        {sections.map(({ Demo, ...section }) => (
          <Section key={section.id} {...section}>
            <Demo />
          </Section>
        ))}
        <Install />
      </main>
      <Footer />
    </div>
  );
}
