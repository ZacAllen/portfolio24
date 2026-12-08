"use client";

import { useCallback, useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";

/**
 * Shared modal built on the native <dialog> element.
 *
 * Replaces MUI's Modal. Escape handling, the backdrop, focus trapping, and
 * making the rest of the page inert all come from the platform — all of that
 * was previously either hand-rolled or missing.
 *
 * Entrance is animated; closing is immediate. Animating exit means holding the
 * dialog open until the animation settles, which is more machinery than the
 * previous behavior justified (both modals had their exit animation either
 * commented out or visibly janky).
 */
interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Applied to the content panel, not the dialog. */
  className?: string;
  /** Accessible name for the dialog. */
  label: string;
  children: ReactNode;
}

const Modal = ({ open, onClose, className = "", label, children }: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Escape fires `cancel`; route it through onClose so React state stays in
  // sync with the element rather than the two drifting apart.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => dialog.removeEventListener("cancel", onCancel);
  }, [onClose]);

  // Clicks on the backdrop land on the dialog itself, not its children.
  const onBackdropClick = useCallback(
    (event: MouseEvent<HTMLDialogElement>) => {
      if (event.target === ref.current) onClose();
    },
    [onClose],
  );

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClick={onBackdropClick}
      className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 text-fg backdrop:bg-black/60"
    >
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className={`relative ${className}`}
        >
          {children}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-2 right-2 cursor-pointer rounded-full p-1 text-gray-400 transition hover:text-gray-200"
          >
            <X size={24} />
          </button>
        </motion.div>
      )}
    </dialog>
  );
};

export default Modal;
