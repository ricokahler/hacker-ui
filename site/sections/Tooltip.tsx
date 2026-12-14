import { tooltip as api } from 'hacker-ui';
import { Button, Tooltip } from 'hacker-ui/react';
import Example from '../examples/Tooltip';
import code from '../examples/Tooltip.tsx?raw';
import { Copy, Sliders } from '../icons';
import { Row } from '../Section';

function Demo() {
  return (
    <Row label="Try it">
      <Example />
      <Tooltip>
        <Button variant="ghost" icon aria-label="Copy" aria-describedby="copy-tip">
          <Copy />
        </Button>
        <Tooltip.Tip id="copy-tip">Copy the install command</Tooltip.Tip>
      </Tooltip>
      <Tooltip>
        <Button icon aria-label="Settings" aria-describedby="settings-tip">
          <Sliders />
        </Button>
        <Tooltip.Tip id="settings-tip">Project settings</Tooltip.Tip>
      </Tooltip>
    </Row>
  );
}

export const tooltipSection = {
  id: 'tooltip',
  title: 'Tooltip',
  group: 'Feedback',
  api: ['tooltip', api] as const,
  summary: 'A hint that shows on hover and on keyboard focus. It describes the control, which keeps its own accessible name.',
  code,
  Demo,
};
