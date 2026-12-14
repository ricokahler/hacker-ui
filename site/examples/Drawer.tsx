import { Button, Drawer, Switch } from 'hacker-ui/react';
import { useState } from 'react';
import { Close } from '../icons';

export default function Example() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open settings</Button>
      <Drawer open={open} onClose={close} aria-labelledby="settings-title">
        <Drawer.Header>
          <h2 id="settings-title">Settings</h2>
          <Button variant="ghost" size="sm" icon aria-label="Close" onClick={close}>
            <Close />
          </Button>
        </Drawer.Header>
        <Drawer.Body>
          <label>
            <Switch defaultChecked /> Deploy on push
          </label>
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="filled" onClick={close}>
            Done
          </Button>
        </Drawer.Footer>
      </Drawer>
    </>
  );
}
