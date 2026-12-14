import { textInput as api } from 'hacker-ui';
import { css } from 'flair';
import { t } from 'hacker-ui';
import { Button, TextInput } from 'hacker-ui/react';
import Example from '../examples/TextInput';
import code from '../examples/TextInput.tsx?raw';
import { Row, Variants } from '../Section';

const joined = css`
  display: flex;
  gap: ${t.space[2]};
  width: min(100%, 360px);
  margin: 0;
`;

function Demo() {
  return (
    <>
      <Row label="Default" layout="columns">
        <Example />
      </Row>
      <Row label="Pick" layout="block">
        <Variants name="textInput" recipe={api}>
          {({ size }) => <TextInput size={size as 'md'} placeholder="you@example.com" aria-label="Email" />}
        </Variants>
      </Row>
      <Row label="Sizes" layout="stack">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <form key={size} className={joined} onSubmit={(event) => event.preventDefault()}>
            <TextInput size={size} placeholder="you@example.com" aria-label={`Email, ${size}`} />
            <Button size={size} variant="filled">
              Join
            </Button>
          </form>
        ))}
      </Row>
      <Row label="States" layout="columns">
        <TextInput placeholder="Placeholder" aria-label="Placeholder" />
        <TextInput defaultValue="Read only" readOnly aria-label="Read only" />
        <TextInput defaultValue="Invalid" aria-invalid="true" aria-label="Invalid" />
        <TextInput defaultValue="Disabled" disabled aria-label="Disabled" />
      </Row>
    </>
  );
}

export const textInputSection = {
  id: 'text-input',
  title: 'Text input',
  group: 'Forms',
  api: ['textInput', api] as const,
  summary: 'For every text type of input. Its three heights are the button heights, so a field and a button line up.',
  code,
  Demo,
};
