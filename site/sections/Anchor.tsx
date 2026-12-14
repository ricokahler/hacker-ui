import { anchor as api } from 'hacker-ui';
import { t } from 'hacker-ui';
import { Anchor } from 'hacker-ui/react';
import Example from '../examples/Anchor';
import code from '../examples/Anchor.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <>
      <Row label="In text" layout="block">
        <Example />
      </Row>
      <Row label="Color">
        <Anchor href="#anchor" color={t.color.info}>
          Status page
        </Anchor>
        <Anchor href="#anchor" color="tomato">
          Changelog
        </Anchor>
      </Row>
    </>
  );
}

export const anchorSection = {
  id: 'anchor',
  title: 'Anchor',
  group: 'Actions',
  api: ['anchor', api] as const,
  summary: 'A text link in the accent, made readable on the page whatever the accent is.',
  code,
  Demo,
};
