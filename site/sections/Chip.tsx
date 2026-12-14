import { chip as api } from 'hacker-ui';
import { chip, t } from 'hacker-ui';
import { Chip } from 'hacker-ui/react';
import { useState } from 'react';
import Example from '../examples/Chip';
import code from '../examples/Chip.tsx?raw';
import { Row } from '../Section';

function Filters() {
  const [on, setOn] = useState('Open');
  return ['Open', 'Merged', 'Closed'].map((name) => (
    <button key={name} className={chip().root} aria-pressed={on === name} onClick={() => setOn(name)}>
      {name}
    </button>
  ));
}

function Tags() {
  const [tags, setTags] = useState(['css', 'design', 'react']);
  return tags.map((tag) => (
    <Chip key={tag}>
      {tag}
      <Chip.Remove aria-label={`Remove ${tag}`} onClick={() => setTags(tags.filter((other) => other !== tag))} />
    </Chip>
  ));
}

function Demo() {
  return (
    <>
      <Row label="Plain">
        <Example />
        <Chip color={t.color.warning}>Queued</Chip>
        <Chip color={t.color.info}>v1.0</Chip>
      </Row>
      <Row label="Clickable">
        <Filters />
      </Row>
      <Row label="Removable">
        <Tags />
      </Row>
    </>
  );
}

export const chipSection = {
  id: 'chip',
  title: 'Chip',
  group: 'Data',
  api: ['chip', api] as const,
  summary: 'A small label for status, filters and tags. On a button it is clickable; with a remove button inside it is removable.',
  code,
  Demo,
};
