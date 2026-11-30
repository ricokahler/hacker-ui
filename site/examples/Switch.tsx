import { Switch } from 'hacker-ui/react';

export default function Example() {
  return (
    <>
      <label>
        <Switch defaultChecked /> Deploy on push
      </label>
      <label>
        <Switch /> Comment on pull requests
      </label>
    </>
  );
}
