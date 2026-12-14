import { css } from 'flair';
import { t } from 'hacker-ui';
import { Button, Drawer } from 'hacker-ui/react';
import { useEffect, useState, type MouseEvent } from 'react';
import { Docs } from './Docs';
import { Footer } from './Footer';
import { Hero } from './Hero';
import { Close } from './icons';
import { SiteNav, useCurrentSection } from './Nav';
import { head, lede, Section, title } from './Section';
import { sections } from './sections';
import { display, extrude, eyebrow } from './theme';
import { Toolbar } from './Toolbar';
import { Workbench } from './workbench/Workbench';

const skip = css`
  position: absolute;
  top: -100px;
  left: ${t.space[3]};
  z-index: 100;
  padding: ${t.space[3]} ${t.space[4]};
  border-radius: ${t.radius};
  background: ${t.color.text};
  color: ${t.color.surface};
  font-weight: 700;
  text-decoration: none;

  &:focus {
    top: ${t.space[3]};
  }
`;

const shell = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);

  @media (width >= 1024px) {
    grid-template-columns: 240px minmax(0, 1fr);
  }
`;

const rail = css`
  display: none;

  @media (width >= 1024px) {
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: ${t.space[6]};
    height: 100vh;
    height: 100dvh;
    box-sizing: border-box;
    padding: ${t.space[5]} ${t.space[3]} ${t.space[8]} ${t.space[5]};
    overflow-y: auto;
    border-right: 1.5px solid ${t.color.text};
    overscroll-behavior: contain;
  }
`;

const brand = css`
  align-self: start;
  padding: 0 ${t.space[1]};
  border-radius: ${t.radius};
  color: ${t.color.text};
  font-size: 40px;
  text-decoration: none;
`;

const column = css`
  min-width: 0;
`;

const main = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[16]} ;
  box-sizing: border-box;
  max-width: 1200px;
  padding: 0 ${t.space[10]};

  &:focus {
    outline: none;
  }

  @media (width < 1024px) {
    gap: ${t.space[12]};
    padding: 0 ${t.space[4]};
  }
`;

const footerWrap = css`
  max-width: 1200px;
  box-sizing: border-box;
  padding: 0 ${t.space[10]};

  @media (width < 1024px) {
    padding: 0 ${t.space[4]};
  }
`;

const reference = css`
  padding-top: ${t.space[8]};
  border-top: 1.5px solid ${t.color.text};
`;

const drawerNav = css`
  padding-bottom: ${t.space[8]};
`;

export function App() {
  const current = useCurrentSection();
  const [menu, setMenu] = useState(false);

  // A link straight to a section: the browser tries to scroll before React
  // has drawn it, and the display font moves things once it loads. So go to
  // the target once more after both, without taking focus.
  useEffect(() => {
    // A malformed escape (`#50%`) names no section: skip the jump, keep the page.
    let id = '';
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    if (!id) return;
    let cancelled = false;
    const settle = () => {
      if (!cancelled) requestAnimationFrame(() => !cancelled && document.getElementById(id)?.scrollIntoView());
    };
    settle();
    document.fonts?.ready.then(settle, settle);
    // Once the person goes anywhere themselves (scrolls, types, follows an
    // in-page link, moves through history), the pending jump is dropped.
    const stop = () => (cancelled = true);
    const link = (event: Event) => {
      if ((event.target as Element | null)?.closest?.('a[href^="#"]')) stop();
    };
    const events = ['wheel', 'touchmove', 'keydown', 'hashchange', 'popstate'] as const;
    for (const name of events) addEventListener(name, stop, { passive: true });
    document.addEventListener('click', link, true);
    return () => {
      cancelled = true;
      for (const name of events) removeEventListener(name, stop);
      document.removeEventListener('click', link, true);
    };
  }, []);

  // From the menu sheet: close it, then go to the section and put focus on
  // its heading, so the next Tab continues from there.
  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    setMenu(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      history.pushState(null, '', `#${id}`);
      target.scrollIntoView();
      const heading = target.querySelector<HTMLElement>('h1, h2') ?? target;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <a href="#main" className={skip}>
        Skip to content
      </a>
      <div className={shell}>
        <aside className={rail} aria-label="Menu">
          <a href="#top" className={`${display} ${extrude} ${brand}`} aria-label="HackerUI, top of the page">
            Hacker UI
          </a>
          <SiteNav idPrefix="rail" current={current} />
        </aside>
        <div className={column}>
          <Toolbar onMenu={() => setMenu(true)} />
          <main id="main" tabIndex={-1} className={main}>
            <Hero />
            <Workbench />
            <Docs />
            <div className={`${head} ${reference}`}>
              <p className={eyebrow}>Reference · {sections.length} primitives</p>
              <h2 className={`${display} ${title}`}>One home per primitive</h2>
              <p className={lede}>
                Each one: what it is for, its classes read from its recipe, live variants and states, and the React code to
                copy. The plain-class version of any of them is the recipe call shown under its name.
              </p>
            </div>
            {sections.map(({ Demo, ...section }) => (
              <Section key={section.id} {...section}>
                <Demo />
              </Section>
            ))}
          </main>
          <div className={footerWrap}>
            <Footer />
          </div>
        </div>
      </div>
      <Drawer open={menu} onClose={() => setMenu(false)} aria-labelledby="menu-title">
        <Drawer.Header>
          <h2 id="menu-title" className={display}>
            Hacker UI
          </h2>
          <Button variant="ghost" size="sm" icon aria-label="Close the menu" onClick={() => setMenu(false)}>
            <Close />
          </Button>
        </Drawer.Header>
        <Drawer.Body>
          <SiteNav idPrefix="sheet" current={current} onNavigate={go} className={drawerNav} />
        </Drawer.Body>
      </Drawer>
    </>
  );
}
