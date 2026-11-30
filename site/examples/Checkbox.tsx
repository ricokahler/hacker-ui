import { Checkbox } from 'hacker-ui/react';

export default function Example() {
  return (
    <>
      <label>
        <Checkbox defaultChecked /> Email me about releases
      </label>
      <label>
        <Checkbox /> Send a weekly digest
      </label>
    </>
  );
}
