import { Field, TextInput } from 'hacker-ui/react';

export default function Example() {
  return (
    <Field>
      <Field.Label htmlFor="project-name">Project name</Field.Label>
      <TextInput id="project-name" defaultValue="hacker-ui" aria-describedby="project-name-help" />
      <Field.HelperText id="project-name-help">Lowercase letters, digits and dashes.</Field.HelperText>
    </Field>
  );
}
