import { select as api } from 'hacker-ui';
import { Select } from 'hacker-ui/react';
import Example from '../examples/Select';
import code from '../examples/Select.tsx?raw';
import { Row, Variants } from '../Section';

const options = (
  <>
    <option>Frankfurt</option>
    <option>Tokyo</option>
  </>
);

function Demo() {
  return (
    <>
      <Row label="Default" layout="columns">
        <Example />
      </Row>
      <Row label="Pick" layout="block">
        <Variants name="select" recipe={api}>
          {({ size }) => (
            <Select size={size as 'md'} aria-label="Region">
              {options}
            </Select>
          )}
        </Variants>
      </Row>
      <Row label="Sizes" layout="stack">
        <Select size="sm" aria-label="Region, small">
          {options}
        </Select>
        <Select aria-label="Region, medium">{options}</Select>
        <Select size="lg" aria-label="Region, large">
          {options}
        </Select>
      </Row>
      <Row label="States" layout="columns">
        <Select aria-invalid="true" aria-label="Invalid region">
          {options}
        </Select>
        <Select disabled aria-label="Disabled region">
          {options}
        </Select>
      </Row>
    </>
  );
}

export const selectSection = {
  id: 'select',
  title: 'Select',
  group: 'Forms',
  api: ['select', api] as const,
  summary: 'The native select, drawn to match the text input. The list of options is the platform’s own.',
  code,
  Demo,
};
