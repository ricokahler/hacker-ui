import { drawer as api } from 'hacker-ui';
import Example from '../examples/Drawer';
import code from '../examples/Drawer.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <Row label="Try it">
      <Example />
    </Row>
  );
}

export const drawerSection = {
  id: 'drawer',
  title: 'Drawer',
  group: 'Overlays',
  api: ['drawer', api] as const,
  summary: 'A modal that slides in from the side, with the same parts and the same behavior.',
  code,
  Demo,
};
