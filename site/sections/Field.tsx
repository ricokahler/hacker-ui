import { Field, TextInput } from 'hacker-ui/react';
import Example from '../examples/Field';
import code from '../examples/Field.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <>
      <Row label="Default" layout="columns">
        <Example />
      </Row>
      <Row label="States" layout="columns">
        <Field>
          <Field.Label htmlFor="field-email">Email</Field.Label>
          <TextInput id="field-email" type="email" defaultValue="ada@" aria-invalid="true" aria-describedby="field-email-help" />
          <Field.HelperText id="field-email-help">Enter a whole address, like ada@example.com.</Field.HelperText>
        </Field>
        <Field>
          <Field.Label htmlFor="field-team">Team</Field.Label>
          <TextInput id="field-team" defaultValue="Platform" disabled aria-describedby="field-team-help" />
          <Field.HelperText id="field-team-help">Set by your organization.</Field.HelperText>
        </Field>
      </Row>
    </>
  );
}

export const fieldSection = {
  id: 'field',
  title: 'Field',
  summary: 'A label, a control and helper text. The helper text turns into the error when the control is invalid, by native validation or aria-invalid.',
  code,
  Demo,
};
