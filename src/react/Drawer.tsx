import { drawer } from '../drawer.js';
import { Modal, type ModalProps } from './Modal.js';
import { useDialog } from './useDialog.js';
import { withClass } from './withClass.js';

export function Drawer({ open, ref, ...props }: ModalProps) {
  return <dialog ref={useDialog(open, ref)} {...withClass(drawer().root, props)} />;
}

Drawer.Header = Modal.Header;
Drawer.Body = Modal.Body;
Drawer.Footer = Modal.Footer;
