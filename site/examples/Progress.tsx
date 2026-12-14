import { Progress } from 'hacker-ui/react';

export default function Example() {
  return (
    <>
      <Progress value={64} max={100} aria-label="Upload" />
      <Progress aria-label="Saving" />
    </>
  );
}
