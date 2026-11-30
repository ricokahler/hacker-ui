import type { ComponentProps } from 'react';
import { modal } from '../modal.js';
import { useDialog } from './useDialog.js';
import { withClass, type Tinted } from './withClass.js';

export type ModalProps = Omit<ComponentProps<'dialog'>, 'open'> &
  Tinted & {
    /** Shows it as a modal. Escape closes it too, so update `open` in `onClose`. */
    open?: boolean;
  };

export function Modal({ open, ref, ...props }: ModalProps) {
  return <dialog ref={useDialog(open, ref)} {...withClass(modal.root, props)} />;
}

Modal.Header = function Header(props: ComponentProps<'header'> & Tinted) {
  return <header {...withClass(modal.header, props)} />;
};

Modal.Body = function Body(props: ComponentProps<'div'> & Tinted) {
  return <div {...withClass(modal.body, props)} />;
};

Modal.Footer = function Footer(props: ComponentProps<'footer'> & Tinted) {
  return <footer {...withClass(modal.footer, props)} />;
};
