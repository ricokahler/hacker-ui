import { Field, TextArea } from 'hacker-ui/react';

export default function Example() {
  return (
    <Field>
      <Field.Label htmlFor="notes">Release notes</Field.Label>
      <TextArea id="notes" defaultValue={'Fix the focus ring on menus.\nAdd the drawer.'} />
    </Field>
  );
}
