import { navList as api } from 'hacker-ui';
import { NavList } from 'hacker-ui/react';
import { useState } from 'react';
import Example from '../examples/NavList';
import code from '../examples/NavList.tsx?raw';
import { Row, Variants } from '../Section';

const tabs = ['Overview', 'Deployments', 'Settings'];

function Horizontal({ orientation }: { orientation: 'vertical' | 'horizontal' }) {
  const [current, setCurrent] = useState('Overview');
  return (
    <NavList orientation={orientation} aria-label="Project sections">
      <NavList.List>
        {tabs.map((tab) => (
          <NavList.Link
            key={tab}
            href="#nav-list"
            current={current === tab && 'page'}
            onClick={(event) => {
              event.preventDefault();
              setCurrent(tab);
            }}
          >
            {tab}
          </NavList.Link>
        ))}
      </NavList.List>
    </NavList>
  );
}

function Demo() {
  return (
    <>
      <Row label="Default" layout="block">
        <Example />
      </Row>
      <Row label="Pick" layout="block">
        <Variants name="navList" recipe={api}>
          {({ orientation }) => <Horizontal orientation={orientation as 'vertical' | 'horizontal'} />}
        </Variants>
      </Row>
    </>
  );
}

export const navListSection = {
  id: 'nav-list',
  title: 'Nav list',
  group: 'Navigation',
  api: ['navList', api] as const,
  summary:
    'Links to the places in an app or a page, grouped under headings. aria-current marks where the user is, so the eye and the screen reader get the same answer. This page’s own menu is one.',
  code,
  Demo,
};
