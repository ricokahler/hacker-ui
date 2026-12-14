import { emptyState as api } from 'hacker-ui';
import Example from '../examples/EmptyState';
import code from '../examples/EmptyState.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <Row label="Default" layout="block">
      <Example />
    </Row>
  );
}

export const emptyStateSection = {
  id: 'empty-state',
  title: 'Empty state',
  group: 'Feedback',
  api: ['emptyState', api] as const,
  summary:
    'What a list or a page shows before it has anything: a heading at the level the outline needs, a sentence on what will be here, and the action that fills it.',
  code,
  Demo,
};
