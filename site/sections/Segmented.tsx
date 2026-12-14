import { segmented as api } from 'hacker-ui';
import { Segmented } from 'hacker-ui/react';
import Example from '../examples/Segmented';
import code from '../examples/Segmented.tsx?raw';
import { Row, Variants } from '../Section';

function Demo() {
  return (
    <>
      <Row label="Default">
        <Example />
      </Row>
      <Row label="Pick" layout="block">
        <Variants name="segmented" recipe={api}>
          {({ size }) => (
            <Segmented size={size as 'sm' | 'md' | 'lg'} defaultValue="list" aria-label="Layout">
              <Segmented.Option value="list">List</Segmented.Option>
              <Segmented.Option value="grid">Grid</Segmented.Option>
              <Segmented.Option value="board">Board</Segmented.Option>
            </Segmented>
          )}
        </Variants>
      </Row>
    </>
  );
}

export const segmentedSection = {
  id: 'segmented',
  title: 'Segmented',
  group: 'Forms',
  api: ['segmented', api] as const,
  summary:
    'One choice out of a few, all in view. It is a group of real radios: one tab stop, arrow keys move the choice, and a form submits the value.',
  code,
  Demo,
};
