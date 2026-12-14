import { menu as api } from 'hacker-ui';
import Example from '../examples/Menu';
import code from '../examples/Menu.tsx?raw';
import { Row } from '../Section';

function Demo() {
  return (
    <Row label="Try it">
      <Example />
    </Row>
  );
}

export const menuSection = {
  id: 'menu',
  title: 'Menu',
  group: 'Overlays',
  api: ['menu', api] as const,
  summary: 'A popover anchored to its button. Tab moves through the items, Escape or a click outside closes it. Without anchor positioning it opens in the middle of the screen.',
  code,
  Demo,
};
