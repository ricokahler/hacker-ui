import { Radio } from 'hacker-ui/react';

export default function Example() {
  return (
    <>
      <label>
        <Radio name="plan" value="hobby" defaultChecked /> Hobby
      </label>
      <label>
        <Radio name="plan" value="pro" /> Pro
      </label>
      <label>
        <Radio name="plan" value="team" /> Team
      </label>
    </>
  );
}
