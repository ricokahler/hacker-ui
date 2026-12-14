import { t } from 'hacker-ui';
import { Chip } from 'hacker-ui/react';

export default function Example() {
  return (
    <>
      <Chip>Draft</Chip>
      <Chip color={t.color.success}>Passing</Chip>
      <Chip color={t.color.danger}>Failing</Chip>
    </>
  );
}
