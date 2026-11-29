import { Field, Select } from 'hacker-ui/react';

export default function Example() {
  return (
    <Field>
      <Field.Label htmlFor="region">Region</Field.Label>
      <Select id="region" defaultValue="fra">
        <option value="iad">Washington, D.C.</option>
        <option value="fra">Frankfurt</option>
        <option value="nrt">Tokyo</option>
      </Select>
    </Field>
  );
}
