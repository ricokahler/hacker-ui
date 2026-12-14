import { Segmented } from 'hacker-ui/react';

export default function Example() {
  return (
    <Segmented name="view" defaultValue="week" aria-label="View">
      <Segmented.Option value="day">Day</Segmented.Option>
      <Segmented.Option value="week">Week</Segmented.Option>
      <Segmented.Option value="month">Month</Segmented.Option>
    </Segmented>
  );
}
