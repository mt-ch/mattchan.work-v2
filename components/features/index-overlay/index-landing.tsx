"use client";

// React and Next.js
import { useEffect, useRef } from "react";

// Shared modules
import type { Piece } from "@/components/features/queue/queue-data";
import { Queue } from "@/components/features/queue/queue";
import { AboutIdentity } from "@/components/layout/about-identity";
import { LandingOverlay } from "@/components/layout/landing-overlay";
import type { AboutQueryResult } from "@/sanity.types";

// Local modules
import { IndexDialog } from "./index-dialog";
import type { IndexView } from "./index-view";
import { useIndexMotion } from "./use-index-motion";
import { useIndexOpen } from "./use-index-open";

/**
 * Moves focus back to the Identity card's Expand button when the Index
 * closes, so keyboard users keep their place.
 *
 * @param shown - Whether the Index is on screen.
 * @returns The ref to put on the Expand button.
 */
function useFocusReturn(shown: boolean) {
  const trigger = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (wasOpen.current && !shown) trigger.current?.focus();
    wasOpen.current = shown;
  }, [shown]);

  return trigger;
}

/** Props for {@link IndexLanding}. */
type IndexLandingProps = {
  about: AboutQueryResult;
  view: IndexView;
  pieces: Piece[];
  heading: string;
  initialOpen: boolean;
};

/**
 * The Landing's contents: the Identity card, the overlay captions and the
 * Queue, plus the Index the card expands into. While the Index is on screen,
 * through its close motion, the Queue is hidden and paused and the
 * availability caption is hidden.
 *
 * @param props.about - The About record, or null when none exists yet.
 * @param props.view - The Index's display data.
 * @param props.pieces - Playground pieces for the Queue.
 * @param props.heading - Text of the Queue's visually hidden h1.
 * @param props.initialOpen - Whether the page was requested with `?index`, so it lands with the Index open.
 * @returns The Landing contents.
 */
export function IndexLanding({
  about,
  view,
  pieces,
  heading,
  initialOpen,
}: IndexLandingProps) {
  const { open, openIndex, closeIndex } = useIndexOpen(initialOpen);
  const { origin, dialog, card, shown, settled } = useIndexMotion(open);
  const trigger = useFocusReturn(shown);

  return (
    <>
      <div
        ref={origin}
        className="relative z-10 col-span-12 flex flex-col gap-4xl lg:top-0 lg:col-span-4 lg:shrink-0"
      >
        <AboutIdentity about={about} onExpand={openIndex} expandRef={trigger} />
      </div>

      <LandingOverlay
        availability={about?.availability}
        hideAvailability={shown}
      />
      {/* contents keeps the fixed Queue out of the Landing's grid */}
      <div className={shown ? "invisible contents" : "contents"}>
        <Queue pieces={pieces} heading={heading} paused={shown} />
      </div>

      <IndexDialog
        open={shown}
        settled={settled}
        onClose={closeIndex}
        view={view}
        dialogRef={dialog}
        cardRef={card}
      />
    </>
  );
}
