import { Field, TextArea } from 'hacker-ui/react';

export default function Example() {
  return (
    <Field label="Release notes">
      <TextArea defaultValue={'Fix the focus ring on menus.\nAdd the drawer.'} />
    </Field>
  );
}
