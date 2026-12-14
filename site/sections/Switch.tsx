import { checkbox as api } from 'hacker-ui';
import { t } from 'hacker-ui';
import { Switch } from 'hacker-ui/react';
import Example from '../examples/Switch';
import code from '../examples/Switch.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <>
      <Row label="In a label" layout="stack">
        <Example />
      </Row>
      <Row label="States">
        <label>
          <Switch defaultChecked color={t.color.success} /> Healthy
        </label>
        <label>
          <Switch disabled /> Disabled
        </label>
        <label>
          <Switch disabled defaultChecked /> Disabled and on
        </label>
      </Row>
    </>
  );
}

export const switchSection = {
  id: 'switch',
  title: 'Switch',
  group: 'Forms',
  api: ['checkbox', api] as const,
  summary: 'A checkbox with role="switch", for settings that apply at once. The checkbox class draws it.',
  code,
  Demo,
};
