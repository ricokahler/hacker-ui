import { progress as api } from 'hacker-ui';
import { Progress } from 'hacker-ui/react';
import Example from '../examples/Progress';
import code from '../examples/Progress.tsx?raw';
import { Row, Variants } from '../Section';

function Demo() {
  return (
    <>
      <Row label="Default" layout="stack">
        <Example />
      </Row>
      <Row label="Pick" layout="block">
        <Variants name="progress" recipe={api}>
          {({ size }) => <Progress size={size as 'sm' | 'md'} value={40} max={100} aria-label="Build" />}
        </Variants>
      </Row>
    </>
  );
}

export const progressSection = {
  id: 'progress',
  title: 'Progress',
  group: 'Feedback',
  api: ['progress', api] as const,
  summary:
    'The native progress element: give it a value when the amount is known, leave it out while it is not. Label it, and set aria-busy on the region that is loading.',
  code,
  Demo,
};
