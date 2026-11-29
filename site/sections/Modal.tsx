import Example from '../examples/Modal';
import code from '../examples/Modal.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <Row label="Try it">
      <Example />
    </Row>
  );
}

export const modalSection = {
  id: 'modal',
  title: 'Modal',
  summary: 'A dialog element with a header, body and footer. The platform traps focus, closes it on Escape and returns focus to the button.',
  code,
  Demo,
};
