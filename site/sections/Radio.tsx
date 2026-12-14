import { radio as api } from 'hacker-ui';
import { Radio } from 'hacker-ui/react';
import Example from '../examples/Radio';
import code from '../examples/Radio.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <>
      <Row label="A group" layout="stack">
        <Example />
      </Row>
      <Row label="States">
        <label>
          <Radio name="radio-states" /> Off
        </label>
        <label>
          <Radio name="radio-states" defaultChecked /> On
        </label>
        <label>
          <Radio name="radio-invalid" aria-invalid="true" /> Invalid
        </label>
        <label>
          <Radio name="radio-disabled" disabled defaultChecked /> Disabled
        </label>
      </Row>
    </>
  );
}

export const radioSection = {
  id: 'radio',
  title: 'Radio',
  group: 'Forms',
  api: ['radio', api] as const,
  summary: 'A native radio button. Radios with one name form a group, and the arrow keys move through it.',
  code,
  Demo,
};
