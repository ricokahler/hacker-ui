import { checkbox as api } from 'hacker-ui';
import { Checkbox } from 'hacker-ui/react';
import Example from '../examples/Checkbox';
import code from '../examples/Checkbox.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <>
      <Row label="In a label" layout="stack">
        <Example />
      </Row>
      <Row label="States">
        <label>
          <Checkbox /> Off
        </label>
        <label>
          <Checkbox defaultChecked /> On
        </label>
        <label>
          <Checkbox
            ref={(element) => {
              if (element) element.indeterminate = true;
            }}
          />{' '}
          Mixed
        </label>
        <label>
          <Checkbox aria-invalid="true" /> Invalid
        </label>
        <label>
          <Checkbox disabled /> Disabled
        </label>
      </Row>
    </>
  );
}

export const checkboxSection = {
  id: 'checkbox',
  title: 'Checkbox',
  group: 'Forms',
  api: ['checkbox', api] as const,
  summary: 'A native checkbox drawn in CSS: on, off, mixed, invalid and disabled. Inside a label it lines up with the text.',
  code,
  Demo,
};
