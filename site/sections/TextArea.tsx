import { textArea as api } from 'hacker-ui';
import { TextArea } from 'hacker-ui/react';
import Example from '../examples/TextArea';
import code from '../examples/TextArea.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <>
      <Row label="Default" layout="columns">
        <Example />
      </Row>
      <Row label="States" layout="columns">
        <TextArea placeholder="Write a comment" aria-label="Comment" />
        <TextArea defaultValue="Too short" aria-invalid="true" aria-label="Invalid comment" />
        <TextArea defaultValue="Locked" disabled aria-label="Disabled comment" />
      </Row>
    </>
  );
}

export const textAreaSection = {
  id: 'text-area',
  title: 'Text area',
  group: 'Forms',
  api: ['textArea', api] as const,
  summary: 'A textarea that grows with its content. Browsers without field-sizing show a fixed one the user can resize.',
  code,
  Demo,
};
