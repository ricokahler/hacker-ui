import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

/** Shows the `<dialog>` as a modal while `open` is true. Without `open` the page drives it. */
export function useDialog(open: boolean | undefined, ref: Ref<HTMLDialogElement> | undefined) {
  const dialog = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => dialog.current!, []);
  useEffect(() => {
    const element = dialog.current;
    if (!element || open === undefined || open === element.open) return;
    if (open) element.showModal();
    else element.close();
  }, [open]);
  return dialog;
}
