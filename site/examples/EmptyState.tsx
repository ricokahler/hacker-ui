import { Button, EmptyState } from 'hacker-ui/react';

export default function Example() {
  return (
    <EmptyState>
      <EmptyState.Title level={3}>No deployments yet</EmptyState.Title>
      <EmptyState.Body>Push to the main branch and the first one shows up here.</EmptyState.Body>
      <EmptyState.Actions>
        <Button variant="filled">Deploy now</Button>
        <Button variant="ghost">Read the guide</Button>
      </EmptyState.Actions>
    </EmptyState>
  );
}
