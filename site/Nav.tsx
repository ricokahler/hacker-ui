import { NavList } from 'hacker-ui/react';
import { useEffect, useState, type MouseEvent } from 'react';
import { getStarted, guides } from './docs';
import { groups } from './sections';

export type NavGroup = { title: string; links: { id: string; title: string }[] };

/** The one reading path: try it, set it up, learn it, look it up. */
export const nav: NavGroup[] = [
  {
    title: 'Start',
    links: [
      { id: 'top', title: 'Overview' },
      { id: 'workbench', title: 'Workbench' },
      ...(getStarted ? [{ id: getStarted.id, title: getStarted.title }] : []),
    ],
  },
  ...(guides.length ? [{ title: 'Guides', links: guides.map(({ id, title }) => ({ id, title })) }] : []),
  ...groups.map(({ group, sections }) => ({
    title: group,
    links: sections.map(({ id, title }) => ({ id, title })),
  })),
];

/** The id of the section at the top of the window, for aria-current. */
export function useCurrentSection() {
  const [current, setCurrent] = useState('top');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const sections = [...document.querySelectorAll<HTMLElement>('[data-nav]')];
      // At the very bottom the last section is current, even if it is short.
      const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const passed = sections.filter((section) => section.getBoundingClientRect().top <= 140);
      const last = bottom ? sections.at(-1) : passed.at(-1);
      setCurrent(last?.id ?? 'top');
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    addEventListener('hashchange', schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      removeEventListener('hashchange', schedule);
    };
  }, []);
  return current;
}

export type SiteNavProps = {
  /** Keeps heading ids unique when the menu is on the page twice. */
  idPrefix: string;
  current: string;
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, id: string) => void;
  className?: string;
};

/** The grouped menu, built from HackerUI's own NavList. */
export function SiteNav({ idPrefix, current, onNavigate, className }: SiteNavProps) {
  return (
    <NavList aria-label="Site" className={className}>
      {nav.map((group) => (
        <div key={group.title}>
          <NavList.Heading id={`${idPrefix}-${group.title.toLowerCase()}`}>{group.title}</NavList.Heading>
          <NavList.List aria-labelledby={`${idPrefix}-${group.title.toLowerCase()}`}>
            {group.links.map(({ id, title }) => (
              <NavList.Link
                key={id}
                href={`#${id}`}
                current={current === id && 'location'}
                onClick={onNavigate && ((event) => onNavigate(event, id))}
              >
                {title}
              </NavList.Link>
            ))}
          </NavList.List>
        </div>
      ))}
    </NavList>
  );
}
