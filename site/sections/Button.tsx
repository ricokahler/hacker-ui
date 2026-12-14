import { button as api } from 'hacker-ui';
import { button, t } from 'hacker-ui';
import { Button } from 'hacker-ui/react';
import Example from '../examples/Button';
import code from '../examples/Button.tsx?raw';
import { Download, Plus, Sliders } from '../icons';
import { Row, Variants } from '../Section';

function Demo() {
  return (
    <>
      <Row label="Variants">
        <Example />
      </Row>
      <Row label="Pick" layout="block">
        <Variants name="button" recipe={api}>
          {({ variant, size, icon }) =>
            icon ? (
              <Button variant={variant as 'filled'} size={size as 'md'} icon aria-label="Add">
                <Plus />
              </Button>
            ) : (
              <Button variant={variant as 'filled'} size={size as 'md'}>
                <Download /> Download
              </Button>
            )
          }
        </Variants>
      </Row>
      <Row label="Sizes">
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg">Large</Button>
      </Row>
      <Row label="Icons">
        <Button variant="filled">
          <Download /> Download
        </Button>
        <Button icon size="sm" aria-label="Add">
          <Plus />
        </Button>
        <Button icon aria-label="Add">
          <Plus />
        </Button>
        <Button icon size="lg" aria-label="Add">
          <Plus />
        </Button>
        <Button variant="ghost" icon aria-label="Settings">
          <Sliders />
        </Button>
      </Row>
      <Row label="Color">
        <Button variant="filled" color={t.color.danger}>
          Delete branch
        </Button>
        <Button color={t.color.danger}>Discard</Button>
        <Button variant="filled" color={t.color.success}>
          Merge
        </Button>
        <Button variant="ghost" color={t.color.info}>
          Details
        </Button>
      </Row>
      <Row label="On a link">
        <a className={button({ variant: 'filled' })} href="#workbench">
          Try it
        </a>
        <a className={button({ variant: 'ghost' })} href="https://github.com/ricokahler/hacker-ui">
          Source
        </a>
      </Row>
      <Row label="Disabled">
        <Button variant="filled" disabled>
          Deploy
        </Button>
        <Button disabled>Preview</Button>
        <Button variant="ghost" disabled>
          Cancel
        </Button>
      </Row>
    </>
  );
}

export const buttonSection = {
  id: 'button',
  title: 'Button',
  group: 'Actions',
  api: ['button', api] as const,
  summary: 'Filled for the main action, outlined for the rest, ghost for the quiet ones. Three sizes, square icon buttons, and the same look on a link.',
  code,
  Demo,
};
