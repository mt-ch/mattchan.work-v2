"use client";

// React and Next.js
import { useEffect, useLayoutEffect, type Ref, type RefObject } from "react";

// Shared modules
import { IdentityHeader } from "@/components/layout/identity-header";

// Local modules
import { AboutSection } from "./about-section";
import type { IndexMotion } from "./index-phase";
import type {
  AboutBio,
  IndexView,
  NewPiece as NewPieceView,
} from "./index-view";
import { NewPiece } from "./new-piece";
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
 * The expanded Identity card, the Index's left panel: its header, About, then
 * the New piece. On desktop the card fills the column's height and the New
 * piece sits at its foot.
 *
 * @param props.ref - Ref to the card, which the open motion grows.
 * @param props.name - The owner's name.
 * @param props.headline - What the owner does.
 * @param props.bio - The About bio, or null to hide About.
 * @param props.newPiece - The New piece, or null to leave the section out.
 * @param props.onMinimize - Closes the Index.
 * @returns The expanded card.
 */
function ExpandedCard({
  ref,
  name,
  headline,
  bio,
  newPiece,
  onMinimize,
}: {
  ref: Ref<HTMLElement>;
  name: string;
  headline: string;
  bio: AboutBio | null;
  newPiece: NewPieceView | null;
  onMinimize: () => void;
}) {
  return (
    <section
      ref={ref}
      className="flex shrink-0 flex-col overflow-hidden rounded-sm bg-foreground lg:col-span-3 lg:min-h-0 lg:overflow-y-auto"
    >
      <IdentityHeader name={name} headline={headline} as="h2">
        <button
          type="button"
          onClick={onMinimize}
          className="type-mono-caption text-surface underline"
        >
          Minimize
        </button>
      </IdentityHeader>

      <AboutSection bio={bio} />

      {newPiece ? <NewPiece piece={newPiece} /> : null}
    </section>
  );
}

/** Props for {@link IndexDialog}. */
type IndexDialogProps = {
  motion: IndexMotion;
  onClose: () => void;
  view: IndexView;
  dialogRef: RefObject<HTMLDialogElement | null>;
  cardRef: Ref<HTMLElement>;
};

/**
 * The Index: an opaque overlay on the Landing holding the expanded Identity
 * card on the left and, filling the right column, the Project list under
 * "Work", which scrolls in its own column. Below lg it is one full-screen
 * sheet that stacks the card above Work in a single scroll.
 *
 * @param props.motion - Where the Index is in its open and close motion; it's on screen while shown, including while it animates closed.
 * @param props.onClose - Closes the Index (Minimize, Esc).
 * @param props.view - The Index's display data.
 * @param props.dialogRef - Ref to the dialog, shared with the open motion.
 * @param props.cardRef - Ref to the expanded card, which the open motion grows.
 * @returns The Index dialog.
 */
export function IndexDialog({
  motion,
  onClose,
  view,
  dialogRef,
  cardRef,
}: IndexDialogProps) {
  useModalDialog(dialogRef, motion.shown, onClose);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Index"
      className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none flex-col gap-xs overflow-y-auto bg-transparent p-sm backdrop:bg-transparent open:flex lg:grid-cols-12 lg:overflow-hidden lg:p-xs lg:open:grid"
    >
      <ExpandedCard
        ref={cardRef}
        name={view.name}
        headline={view.headline}
        newPiece={view.newPiece}
        bio={view.bio}
        onMinimize={onClose}
      />

      <ProjectPanel rows={view.rows} index={motion} />
    </dialog>
  );
}
