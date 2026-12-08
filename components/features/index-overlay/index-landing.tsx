"use client";

// Shared modules
import type { Piece } from "@/components/features/queue/queue-data";
import { Queue } from "@/components/features/queue/queue";
import { LandingOverlay } from "@/components/layout/landing-overlay";
import type { AboutQueryResult } from "@/sanity.types";

// Local modules
import { IndexLayer } from "./index-layer";
import type { IndexView } from "./index-view";
import { useIndexMotion } from "./use-index-motion";
import { useIndexOpen } from "./use-index-open";

/** Props for {@link IndexLanding}. */
type IndexLandingProps = {
  about: AboutQueryResult;
  view: IndexView;
  pieces: Piece[];
  heading: string;
  initialOpen: boolean;
};

/**
 * The Landing's contents: the Landing overlay and the Queue, with the
 * Identity card in a layer above them that expands into the Index. While the
 * Index is on screen, through its close motion, the rest of the Landing is
 * inert and the Queue's motion and videos are paused.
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
  const { layerRefs, landingRef, motion } = useIndexMotion(open);
  const { shown } = motion;

  return (
    <>
      {/* Contents, so the overlay keeps its place in the Landing grid */}
      <div ref={landingRef} className="contents" inert={shown}>
        <LandingOverlay about={about} />
        <div data-queue className="fixed inset-0 z-0">
          <Queue pieces={pieces} heading={heading} paused={shown} />
        </div>
      </div>

      <IndexLayer
        about={about}
        view={view}
        motion={motion}
        refs={layerRefs}
        loadedOpen={initialOpen}
        onOpen={openIndex}
        onClose={closeIndex}
      />
    </>
  );
}
