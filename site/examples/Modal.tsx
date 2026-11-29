import { t } from 'hacker-ui';
import { Button, Modal } from 'hacker-ui/react';
import { useState } from 'react';

export default function Example() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete project</Button>
      <Modal open={open} onClose={close} aria-labelledby="delete-title">
        <Modal.Header>
          <h2 id="delete-title">Delete project?</h2>
        </Modal.Header>
        <Modal.Body>
          <p>This removes the project and all of its deployments. You cannot undo it.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button variant="filled" color={t.color.danger} onClick={close}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
