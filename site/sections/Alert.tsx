import { alert as api } from 'hacker-ui';
import { Alert } from 'hacker-ui/react';
import Example from '../examples/Alert';
import code from '../examples/Alert.tsx?raw';
import { Row, Variants } from '../Section';

const words = {
  accent: ['Heads up', 'Builds run on the new runners from Monday.'],
  success: ['Invite saved', 'Ada Lovelace can now edit this project.'],
  warning: ['Almost full', 'This project uses 92% of its storage.'],
  danger: ['Could not save', 'The server did not answer. Your changes are kept; try again.'],
} as const;

function Demo() {
  return (
    <>
      <Row label="Default" layout="block">
        <Example />
      </Row>
      <Row label="Pick" layout="block">
        <Variants name="alert" recipe={api}>
          {({ tone }) => {
            const [heading, body] = words[tone as keyof typeof words];
            return (
              <Alert tone={tone as keyof typeof words} role="note">
                <Alert.Title>{heading}</Alert.Title>
                <p>{body}</p>
              </Alert>
            );
          }}
        </Variants>
      </Row>
    </>
  );
}

export const alertSection = {
  id: 'alert',
  title: 'Alert',
  group: 'Feedback',
  api: ['alert', api] as const,
  summary:
    'A message about the page or a task. React gives it role="status", or role="alert" for danger; mount it with its words so they are read once. The tone is a rule and a wash, so the text stays readable in any tone.',
  code,
  Demo,
};
