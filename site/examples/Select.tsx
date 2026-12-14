import { Field, Select } from 'hacker-ui/react';

export default function Example() {
  return (
    <Field label="Region">
      <Select defaultValue="fra">
        <option value="iad">Washington, D.C.</option>
        <option value="fra">Frankfurt</option>
        <option value="nrt">Tokyo</option>
      </Select>
    </Field>
  );
}
