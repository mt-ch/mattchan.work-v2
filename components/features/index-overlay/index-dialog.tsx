"use client";

// React and Next.js
import { useEffect, useLayoutEffect, useRef } from "react";

// Local modules
import type { IndexView } from "./index-view";
import { ProjectList } from "./project-list";

/**
 * Shows the dialog as modal while open, which traps focus and makes the page
 * behind it inert, and closes it when not.
 *
 * @param open - Whether the Index is on screen.
 * @param onClose - Called when the visitor dismisses the dialog, as on Esc.
 * @returns The ref to put on the dialog element.
 */
function useModalDialog(open: boolean, onClose: () => void) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Layout effect so the dialog is shown before its open motion measures it
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;

    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  // Esc would close the dialog at once; hold it open so the close motion plays.
  // If the browser closes it anyway, report that so the URL still follows.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    const handleClose = () => onClose();
    el.addEventListener("cancel", handleCancel);
    el.addEventListener("close", handleClose);

    return () => {
      el.removeEventListener("cancel", handleCancel);
      el.removeEventListener("close", handleClose);
    };
  }, [onClose]);

  return dialog;
}

/**
 * The expanded Identity card, the Index's left panel.
 *
 * @param props.name - The owner's name.
 * @param props.headline - One or two lines describing what they do.
 * @param props.onMinimize - Closes the Index.
 * @returns The expanded card.
 */
function ExpandedCard({
  name,
  headline,
  onMinimize,
}: {
  name: string;
  headline: string;
  onMinimize: () => void;
}) {
  return (
    <section
      data-index-card
      className="flex flex-col self-start overflow-hidden rounded-sm bg-foreground lg:col-span-4"
    >
      <div className="flex items-start justify-between gap-xs p-xs">
        <div className="flex flex-col">
          <h2 className="type-mono-caption text-surface">{name}</h2>
          <p className="type-mono-caption whitespace-pre-line text-muted">
            {headline}
          </p>
        </div>
        <button
          type="button"
          onClick={onMinimize}
          className="type-mono-caption text-surface underline"
        >
          Minimize
        </button>
      </div>
    </section>
  );
}

/**
 * The Index: an opaque overlay on the Landing holding the expanded Identity
 * card on the left and the Project list on the right, which scrolls in its
 * own column.
 *
 * @param props.open - Whether the Index is on screen, including while it animates closed.
 * @param props.onClose - Closes the Index (Minimize, Esc).
 * @param props.name - The owner's name.
 * @param props.headline - The owner's headline.
 * @param props.view - The Index's display data.
 * @returns The Index dialog.
 */
export function IndexDialog({
  open,
  onClose,
  name,
  headline,
  view,
}: {
  open: boolean;
  onClose: () => void;
  name: string;
  headline: string;
  view: IndexView;
}) {
  const dialog = useModalDialog(open, onClose);

  return (
    <dialog
      ref={dialog}
      aria-label="Index"
      className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none flex-col gap-sm overflow-y-auto bg-background p-sm open:flex lg:grid-cols-12 lg:overflow-hidden lg:p-xs lg:open:grid"
    >
      <ExpandedCard name={name} headline={headline} onMinimize={onClose} />

      <section
        aria-label="Project list"
        className="rounded-sm bg-surface p-xs lg:col-span-8 lg:min-h-0 lg:overflow-y-auto"
      >
        <ProjectList rows={view.rows} />
      </section>
    </dialog>
  );
}
