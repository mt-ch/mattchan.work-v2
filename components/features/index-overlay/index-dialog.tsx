"use client";

// React and Next.js
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

// Local modules
import { DisciplineFilter } from "./discipline-filter";
import { filterRows, type IndexView } from "./index-view";
import type { OwnerDetails } from "./owner-details";
import { OwnerDetailsList } from "./owner-details-list";
import { ProjectPanel } from "./project-panel";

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
 * @param props.projectCount - How many Projects the Index lists.
 * @param props.details - The owner's details from About.
 * @param props.onMinimize - Closes the Index.
 * @param props.children - Blocks below the header, such as the disciplines.
 * @returns The expanded card.
 */
function ExpandedCard({
  name,
  headline,
  projectCount,
  details,
  onMinimize,
  children,
}: {
  name: string;
  headline: string;
  projectCount: number;
  details: OwnerDetails;
  onMinimize: () => void;
  children?: ReactNode;
}) {
  return (
    <section
      data-index-card
      className="flex shrink-0 flex-col overflow-hidden rounded-sm bg-foreground lg:col-span-4 lg:self-start"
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

      <OwnerDetailsList projectCount={projectCount} details={details} />
      {children}
    </section>
  );
}

/**
 * The Index: an opaque overlay on the Landing holding the expanded Identity
 * card on the left and, on the right, the Preview beside the Project list,
 * which scrolls in its own column. Below lg it is one full-screen sheet that
 * stacks the card above the Project list in a single scroll, with no Preview.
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
  const [discipline, setDiscipline] = useState<string | null>(null);

  return (
    <dialog
      ref={dialog}
      aria-label="Index"
      className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none flex-col gap-sm overflow-y-auto bg-background p-sm open:flex lg:grid-cols-12 lg:overflow-hidden lg:p-xs lg:open:grid"
    >
      <ExpandedCard
        name={name}
        headline={headline}
        projectCount={view.projectCount}
        details={view.owner}
        onMinimize={onClose}
      >
        <DisciplineFilter
          disciplines={view.disciplines}
          active={discipline}
          onChange={setDiscipline}
        />
      </ExpandedCard>

      <ProjectPanel view={view} rows={filterRows(view.rows, discipline)} />
    </dialog>
  );
}
