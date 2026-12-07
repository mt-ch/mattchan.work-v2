"use client";

// React and Next.js
import {
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";

// Shared modules
import { IdentityHeader } from "@/components/layout/identity-header";

// Local modules
import { DisciplineFilter } from "./discipline-filter";
import type { IndexView } from "./index-view";
import type { OwnerDetails } from "./owner-details";
import { OwnerDetailsList } from "./owner-details-list";
import { ProjectPanel } from "./project-panel";

/**
 * Shows the dialog as modal while open, which traps focus and makes the page
 * behind it inert, and closes it when not. Esc goes through `onClose` so the
 * close motion plays.
 *
 * @param dialog - Ref to the dialog element.
 * @param open - Whether the Index is on screen.
 * @param onClose - Called when the visitor dismisses the dialog, as on Esc.
 */
function useModalDialog(
  dialog: RefObject<HTMLDialogElement | null>,
  open: boolean,
  onClose: () => void,
) {
  // Layout effect so the dialog is shown before its open motion measures it
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;

    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [dialog, open]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;

    /**
     * Takes Esc before the browser does. Chrome won't let `cancel` hold the
     * dialog open twice without a click between, so it's stopped at keydown.
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      event.preventDefault();
      onClose();
    };

    /** Holds the dialog open on any other cancel, such as a back gesture. */
    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };

    /** Keeps the URL in step if the browser closes the dialog anyway. */
    const handleClose = () => {
      if (!el.open) onClose();
    };

    el.addEventListener("keydown", handleKeyDown);
    el.addEventListener("cancel", handleCancel);
    el.addEventListener("close", handleClose);

    return () => {
      el.removeEventListener("keydown", handleKeyDown);
      el.removeEventListener("cancel", handleCancel);
      el.removeEventListener("close", handleClose);
    };
  }, [dialog, onClose]);
}

/**
 * The expanded Identity card, the Index's left panel.
 *
 * @param props.ref - Ref to the card, which the open motion grows.
 * @param props.details - The owner's details from About.
 * @param props.projectCount - How many Projects the Index lists.
 * @param props.onMinimize - Closes the Index.
 * @param props.children - Blocks below the header, such as the disciplines.
 * @returns The expanded card.
 */
function ExpandedCard({
  ref,
  details,
  projectCount,
  onMinimize,
  children,
}: {
  ref: Ref<HTMLElement>;
  details: OwnerDetails;
  projectCount: number;
  onMinimize: () => void;
  children?: ReactNode;
}) {
  return (
    <section
      ref={ref}
      className="flex shrink-0 flex-col overflow-hidden rounded-sm bg-foreground lg:col-span-4 lg:self-start"
    >
      <IdentityHeader name={details.name} headline={details.headline} as="h2">
        <button
          type="button"
          onClick={onMinimize}
          className="type-mono-caption text-surface underline"
        >
          Minimize
        </button>
      </IdentityHeader>

      <OwnerDetailsList projectCount={projectCount} details={details} />
      {children}
    </section>
  );
}

/** Props for {@link IndexDialog}. */
type IndexDialogProps = {
  open: boolean;
  onClose: () => void;
  view: IndexView;
  dialogRef: RefObject<HTMLDialogElement | null>;
  cardRef: Ref<HTMLElement>;
};

/**
 * The Index: an opaque overlay on the Landing holding the expanded Identity
 * card on the left and, on the right, the Preview beside the Project list,
 * which scrolls in its own column. Below lg it is one full-screen sheet that
 * stacks the card above the Project list in a single scroll, with no Preview.
 *
 * @param props.open - Whether the Index is on screen, including while it animates closed.
 * @param props.onClose - Closes the Index (Minimize, Esc).
 * @param props.view - The Index's display data.
 * @param props.dialogRef - Ref to the dialog, shared with the open motion.
 * @param props.cardRef - Ref to the expanded card, which the open motion grows.
 * @returns The Index dialog.
 */
export function IndexDialog({
  open,
  onClose,
  view,
  dialogRef,
  cardRef,
}: IndexDialogProps) {
  useModalDialog(dialogRef, open, onClose);
  const [discipline, setDiscipline] = useState<string | null>(null);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Index"
      className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none flex-col gap-sm overflow-y-auto bg-background p-sm open:flex lg:grid-cols-12 lg:overflow-hidden lg:p-xs lg:open:grid"
    >
      <ExpandedCard
        ref={cardRef}
        details={view.owner}
        projectCount={view.projectCount}
        onMinimize={onClose}
      >
        <DisciplineFilter
          disciplines={view.disciplines}
          active={discipline}
          onChange={setDiscipline}
        />
      </ExpandedCard>

      {/* Remounting on each open resets the Preview to the bio, since a row
          hovered when the Index closed never reports the pointer leaving */}
      <ProjectPanel
        key={open ? "shown" : "hidden"}
        view={view}
        discipline={discipline}
      />
    </dialog>
  );
}
