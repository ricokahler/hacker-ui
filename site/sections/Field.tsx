import { field as api } from 'hacker-ui';
import { Checkbox, Field, Select, TextInput } from 'hacker-ui/react';
import { useState } from 'react';
import Example from '../examples/Field';
import code from '../examples/Field.tsx?raw';
import { Row } from '../Section';

/** A field the app validates: the error shows while it is set, and goes once the input is fixed. */
function Validated() {
  const [value, setValue] = useState('ada@');
  const error = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? undefined : 'Enter a whole address, like ada@example.com.';
  return (
    <Field label="Email" hint="Where the invite goes." error={error}>
      <TextInput type="email" value={value} onChange={(event) => setValue(event.target.value)} />
    </Field>
  );
}

function Demo() {
  return (
    <>
      <Row label="Default" layout="columns">
        <Example />
      </Row>
      <Row label="Error" layout="columns">
        <Validated />
        <Field label="Team" hint="Set by your organization.">
          <TextInput defaultValue="Platform" disabled />
        </Field>
      </Row>
      <Row label="Any control" layout="columns">
        <Field label="Region" hint="Where new projects deploy.">
          <Select defaultValue="fra">
            <option value="fra">Frankfurt</option>
            <option value="nrt">Tokyo</option>
          </Select>
        </Field>
        <Field label="Terms" error="Accept the terms to continue.">
          <Checkbox />
        </Field>
      </Row>
    </>
  );
}

export const fieldSection = {
  id: 'field',
  title: 'Field',
  group: 'Forms',
  api: ['field', api] as const,
  summary:
    'A label, one control, a hint and an error, wired by ids. In React, Field gives its control the id, aria-describedby, aria-invalid and aria-errormessage; the error shows while the app sets it.',
  code,
  Demo,
};
