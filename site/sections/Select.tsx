import { Select } from 'hacker-ui/react';
import Example from '../examples/Select';
import code from '../examples/Select.tsx?raw';
import { Row } from '../Section';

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
  summary: 'The native select, drawn to match the text input. The list of options is the platform’s own.',
  code,
  Demo,
};
