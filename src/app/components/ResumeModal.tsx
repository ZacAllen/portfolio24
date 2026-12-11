"use client";

import { Download } from "lucide-react";
import Modal from "./Modal";

/**
 * Served straight from /public rather than imported. The previous webpack
 * `asset/resource` import existed only for react-pdf, and dropping it is what
 * empties next.config.mjs — which in turn unblocks Turbopack in Phase 4.
 */
export const RESUME_URL = "/assets/docs/ZAllenResume.pdf";

/**
 * Renders the résumé in an <iframe> using the browser's own PDF viewer.
 * Replaces react-pdf, which pulled its worker from unpkg at runtime on every
 * open and had to be version-matched against the installed pdfjs.
 */
interface ResumeModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const ResumeModal = ({ open, setOpen }: ResumeModalProps) => (
  <Modal open={open} onClose={() => setOpen(false)} label="Résumé" className="rounded-xl bg-white p-4 pb-16">
    <iframe src={RESUME_URL} title="Zach Allen résumé" className="h-[80vh] w-[min(90vw,46rem)] border-0" />
    <a
      href={RESUME_URL}
      download="ZAllenResume"
      target="_blank"
      rel="noreferrer"
      className="absolute bottom-4 left-4 flex w-30 items-center justify-center gap-1 rounded-4xl bg-brand py-2 font-body font-semibold text-white transition hover:opacity-90"
    >
      Download
      <Download size={18} />
    </a>
  </Modal>
);

export default ResumeModal;
