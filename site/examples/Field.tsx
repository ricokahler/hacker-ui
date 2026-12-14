import { Field, TextInput } from 'hacker-ui/react';

export default function Example() {
  return (
    <Field label="Project name" hint="Lowercase letters, digits and dashes.">
      <TextInput defaultValue="hacker-ui" required />
    </Field>
  );
}
