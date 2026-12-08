"use client";

// React and Next.js
import { useEffect, type CSSProperties, type Ref } from "react";

// Shared modules
import { aboutIdentity } from "@/components/layout/about-identity";
import { IdentityCard } from "@/components/layout/identity-card";
import type { AboutQueryResult } from "@/sanity.types";

// Local modules
import { AboutSection } from "./about-section";
import type { IndexMotion } from "./index-phase";
import type { IndexView } from "./index-view";
import { INDEX_EASE_CSS, indexMotionConfig } from "./motion-config";
import { NewPiece } from "./new-piece";
import { ProjectPanel } from "./project-panel";
import type { IndexLayerRefs } from "./use-index-motion";

/** The layer's grid, matching the Landing's so the card never shifts. */
const GRID =
  "fixed inset-0 z-20 flex flex-col p-sm lg:grid lg:grid-cols-12 lg:gap-sm lg:p-xs";

/** How the layer and the card look while the Index is shown, and while closed. */
const LOOKS = {
  /**
   * An opaque sheet that scrolls below `lg`, without scroll anchoring so
   * rows changing height never jump it; the card fills the screen there and
   * its column above.
   */
  shown: {
    layer: `${GRID} gap-xs overflow-y-auto bg-background [overflow-anchor:none] lg:grid-rows-1 lg:overflow-hidden lg:bg-transparent`,
    card: "min-h-full shrink-0 lg:col-span-4 lg:min-h-0 lg:overflow-y-auto",
  },
  /** Only the card takes the pointer, peeking open a few px on hover when motion is allowed. */
  closed: {
    layer: `${GRID} pointer-events-none`,
    card: "pointer-events-auto lg:col-span-4 lg:self-start motion-safe:transition-[padding-bottom] motion-safe:duration-(--index-peek-ms) motion-safe:ease-(--index-ease) motion-safe:hover:pb-(--index-peek)",
  },
};

/** The Index's CSS timings and ease, from the motion config, for its Tailwind classes. */
const MOTION_VARS = {
  "--index-ease": INDEX_EASE_CSS,
  "--index-peek": `${indexMotionConfig.peek.px}px`,
  "--index-peek-ms": `${indexMotionConfig.peek.durationMs}ms`,
  "--index-hover-ms": `${indexMotionConfig.rows.hoverColourMs}ms`,
} as CSSProperties;

/** What makes the shown layer a modal dialog. */
const DIALOG = {
  role: "dialog",
  "aria-modal": true,
  "aria-label": "Index",
} as const;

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
  refs: IndexLayerRefs;
  loadedOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
};

/**
 * The fixed layer above the Landing holding the Identity card, which expands
 * in place into the Index (ADR 0015). Collapsed, the card sits where the
 * Landing grid puts it. Shown, the layer is a modal dialog: the card keeps
 * its place and width with About and the New piece unfolded below, and the
 * Project list fills the columns beside it. Below `lg` it is one full-screen
 * sheet, the card filling the screen and the Project list following in the
 * same scroll.
 *
 * @param props.about - The About record, for the card.
 * @param props.view - The Index's display data.
 * @param props.motion - Where the Index is in its open and close motion; it's shown while it closes too.
 * @param props.refs - Refs to the card, its head and body, and the Project list's section, which the Index's motion moves.
 * @param props.loadedOpen - Whether the page loaded with the Index open, so the toggle takes focus.
 * @param props.onOpen - Opens the Index.
 * @param props.onClose - Closes the Index (the toggle, Esc).
 * @returns The layer.
 */
export function IndexLayer({
  about,
  view,
  motion,
  refs,
  loadedOpen,
  onOpen,
  onClose,
}: IndexLayerProps) {
  const { shown, heldOpen } = motion;
  const look = shown ? LOOKS.shown : LOOKS.closed;
  useEscapeCloses(shown, onClose);

  return (
    <div className={look.layer} style={MOTION_VARS} {...(shown && DIALOG)}>
      <IdentityCard
        {...aboutIdentity(about)}
        toggle={{
          expanded: heldOpen,
          onToggle: heldOpen ? onClose : onOpen,
          focusOnLoad: loadedOpen,
        }}
        cardRef={refs.card}
        headRef={refs.head}
        className={look.card}
      >
        {shown ? <CardBody bodyRef={refs.body} view={view} /> : null}
      </IdentityCard>

      {shown ? (
        <ProjectPanel rows={view.rows} index={motion} panelRef={refs.panel} />
      ) : null}
    </div>
  );
}
