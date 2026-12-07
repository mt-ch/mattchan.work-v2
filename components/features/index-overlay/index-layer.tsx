"use client";

// React and Next.js
import { useEffect, type CSSProperties, type Ref } from "react";

// Shared modules
import { AboutIdentity } from "@/components/layout/about-identity";
import type { AboutQueryResult } from "@/sanity.types";

// Local modules
import { AboutSection } from "./about-section";
import type { IndexMotion } from "./index-phase";
import type { IndexView } from "./index-view";
import { indexMotionConfig } from "./motion-config";
import { NewPiece } from "./new-piece";
import { ProjectPanel } from "./project-panel";

/** The layer's grid, matching the Landing's so the card never shifts. */
const GRID =
  "fixed inset-0 z-20 flex flex-col p-sm lg:grid lg:grid-cols-12 lg:gap-sm lg:p-xs";

/** The layer while the Index is shown: a sheet that scrolls below `lg`. */
const SHOWN = `${GRID} gap-xs overflow-y-auto lg:grid-rows-1 lg:overflow-hidden`;

/** The layer while closed: only the card takes the pointer. */
const CLOSED = `${GRID} pointer-events-none`;

/** The expanded card: it fills the screen below `lg`, its column above. */
const CARD_SHOWN =
  "min-h-full shrink-0 lg:col-span-4 lg:min-h-0 lg:overflow-y-auto";

/** The collapsed card, peeking open a few px on hover when motion is allowed. */
const CARD_CLOSED =
  "pointer-events-auto lg:col-span-4 lg:self-start motion-safe:transition-[padding-bottom] motion-safe:hover:pb-(--peek)";

/** The peek's size and timing, from the motion config. */
const PEEK_STYLE = {
  "--peek": `${indexMotionConfig.peek.px}px`,
  transitionDuration: `${indexMotionConfig.peek.durationMs}ms`,
  transitionTimingFunction: `cubic-bezier(${indexMotionConfig.ease.join(",")})`,
} as CSSProperties;

/**
 * Closes the Index on Esc while it's shown, through the same path as the
 * card's toggle.
 *
 * @param shown - Whether the Index is on screen.
 * @param onClose - Closes the Index.
 */
function useEscapeCloses(shown: boolean, onClose: () => void) {
  useEffect(() => {
    if (!shown) return;

    /** Closes on Esc. */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      event.preventDefault();
      onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [shown, onClose]);
}

/**
 * What unfolds below the expanded card's head: About, then the New piece at
 * the card's foot.
 *
 * @param props.bodyRef - Ref to the body, which fades in as the card reveals it.
 * @param props.view - The Index's display data.
 * @returns The card's body.
 */
function CardBody({
  bodyRef,
  view,
}: {
  bodyRef: Ref<HTMLDivElement>;
  view: IndexView;
}) {
  return (
    <div ref={bodyRef} className="flex flex-1 flex-col">
      <AboutSection bio={view.bio} />
      {view.newPiece ? <NewPiece piece={view.newPiece} /> : null}
    </div>
  );
}

/** Props for {@link IndexLayer}. */
type IndexLayerProps = {
  about: AboutQueryResult;
  view: IndexView;
  motion: IndexMotion;
  cardRef: Ref<HTMLElement>;
  headRef: Ref<HTMLDivElement>;
  bodyRef: Ref<HTMLDivElement>;
  panelRef: Ref<HTMLElement>;
  onOpen: () => void;
  onClose: () => void;
};

/**
 * The fixed layer above the Landing holding the Identity card, which expands
 * in place into the Index (ADR 0015). Collapsed, the card sits where the
 * Landing grid puts it. Shown, the layer is a modal dialog: the card keeps
 * its place and width with About and the New piece unfolded below, and the
 * Work panel fills the columns beside it. Below `lg` it is one full-screen
 * sheet, the card filling the screen and Work following in the same scroll.
 *
 * @param props.about - The About record, for the card.
 * @param props.view - The Index's display data.
 * @param props.motion - Where the Index is in its open and close motion; it's shown while it closes too.
 * @param props.cardRef - Ref to the card, which the Index's motion reveals.
 * @param props.headRef - Ref to the card's head, the part shown while collapsed.
 * @param props.bodyRef - Ref to About and the New piece, which fade in.
 * @param props.panelRef - Ref to the Work panel, which wipes in.
 * @param props.onOpen - Opens the Index.
 * @param props.onClose - Closes the Index (the toggle, Esc).
 * @returns The layer.
 */
export function IndexLayer({
  about,
  view,
  motion,
  cardRef,
  headRef,
  bodyRef,
  panelRef,
  onOpen,
  onClose,
}: IndexLayerProps) {
  const { shown, heldOpen } = motion;
  useEscapeCloses(shown, onClose);

  return (
    <div
      className={shown ? SHOWN : CLOSED}
      {...(shown && {
        role: "dialog",
        "aria-modal": true,
        "aria-label": "Index",
      })}
    >
      <AboutIdentity
        about={about}
        toggle={{ expanded: heldOpen, onToggle: heldOpen ? onClose : onOpen }}
        cardRef={cardRef}
        headRef={headRef}
        className={shown ? CARD_SHOWN : CARD_CLOSED}
        style={shown ? undefined : PEEK_STYLE}
      >
        {shown ? <CardBody bodyRef={bodyRef} view={view} /> : null}
      </AboutIdentity>

      {shown ? (
        <ProjectPanel rows={view.rows} index={motion} panelRef={panelRef} />
      ) : null}
    </div>
  );
}
