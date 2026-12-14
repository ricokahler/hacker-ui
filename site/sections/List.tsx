import { list as api } from 'hacker-ui';
import { list } from 'hacker-ui';
import { List } from 'hacker-ui/react';
import Example from '../examples/List';
import code from '../examples/List.tsx?raw';
import { ChevronRight } from '../icons';
import { Row } from '../Section';

const pages = ['Overview', 'Deployments', 'Settings'];

function Demo() {
  return (
    <>
      <Row label="Default" layout="block">
        <Example />
      </Row>
      <Row label="Clickable" layout="block">
        <List>
          {pages.map((page) => (
            <li key={page}>
              <a className={list().row} href="#list" aria-current={page === 'Overview' ? 'page' : undefined}>
                <span className={list().main}>{page}</span>
                <ChevronRight />
              </a>
            </li>
          ))}
        </List>
      </Row>
    </>
  );
}

export const listSection = {
  id: 'list',
  title: 'List',
  group: 'Data',
  api: ['list', api] as const,
  summary: 'Rows with optional leading and trailing content. A row on a link or a button is clickable, and aria-current marks the selected one.',
  code,
  Demo,
};
