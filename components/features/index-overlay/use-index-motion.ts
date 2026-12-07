"use client";

// React and Next.js
import {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  type ActionDispatch,
  type RefObject,
} from "react";

// Third-party libraries
import type { gsap } from "gsap";

// Shared modules
import { useDesktop } from "@/lib/motion/use-desktop";
import { useMotionAllowed } from "@/lib/motion/use-motion-allowed";

// Local modules
import {
  clearIndexMotion,
  type IndexMotionTargets,
} from "./index-motion-targets";
import {
  nextIndexPhase,
  toIndexMotion,
  type IndexPhase,
  type IndexPhaseEvent,
  type IndexRest,
} from "./index-phase";
import { buildCloseTimeline, buildOpenTimeline } from "./index-timelines";

/** Refs to the elements the Index's motion moves. */
type IndexMotionRefs = {
  card: RefObject<HTMLElement | null>;
  head: RefObject<HTMLDivElement | null>;
  body: RefObject<HTMLDivElement | null>;
  panel: RefObject<HTMLElement | null>;
  landing: RefObject<HTMLDivElement | null>;
};

/**
 * Reads the elements the motion moves from their refs. In the Landing, the
 * Queue is marked `data-queue` and the captions that fade out are marked
 * `data-landing-caption`.
 *
 * @param refs - The refs.
 * @returns The elements, or null when the card isn't mounted.
 */
function readTargets(refs: IndexMotionRefs): IndexMotionTargets | null {
  const { card, head, body, panel, landing } = refs;
  if (!card.current || !head.current) return null;

  const behind = landing.current;
  const captions = behind?.querySelectorAll("[data-landing-caption]") ?? [];

  return {
    card: card.current,
    head: head.current,
    body: body.current,
    panel: panel.current,
    queue: behind?.querySelector<HTMLElement>("[data-queue]") ?? null,
    captions: Array.from(captions),
  };
}

/**
 * Runs the timeline for each moving phase: opening and closing each build
 * their own, and one that interrupts the other starts from wherever
 * everything is. At rest, it drops the motion's inline styles.
 *
 * @param phase - Where the Index is in its motion.
 * @param desktop - Whether the desktop choreography runs.
 * @param refs - Refs to the elements the motion moves.
 * @param dispatch - Reports when a timeline reaches its end.
 */
function usePhaseTimelines(
  phase: IndexPhase,
  desktop: boolean,
  refs: IndexMotionRefs,
  dispatch: ActionDispatch<[IndexPhaseEvent]>,
) {
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const refsAtMount = useRef(refs);

  // Layout effect so each phase's starting styles apply before it paints
  useLayoutEffect(() => {
    const targets = readTargets(refsAtMount.current);
    const running = timeline.current;
    running?.kill();
    timeline.current = null;

    if (phase === "open" || phase === "closed") {
      if (targets) clearIndexMotion(targets);
      return;
    }

    // Without a card there is nothing to move, so arrive at once
    const end: IndexRest = phase === "opening" ? "open" : "closed";
    const onDone = () => dispatch({ type: "settled", at: end });
    if (!targets) return onDone();

    const build = phase === "opening" ? buildOpenTimeline : buildCloseTimeline;
    timeline.current = build(targets, { desktop, fromRest: !running, onDone });
  }, [phase, desktop, dispatch]);

  // Stop any motion on unmount
  useEffect(() => () => void timeline.current?.kill(), []);
}

/**
 * Animates the Identity card expanding into the Index and collapsing back,
 * and decides when the Index is on screen. Opening and closing each have
 * their own timeline; a change of mind mid-way starts the other one from
 * wherever everything is. Under reduced motion it switches instantly, as it
 * does when the page loads open.
 *
 * @param open - Whether the Index is requested open.
 * @returns Refs for the card, its head and unfolding body, the Work panel
 * and the Landing behind it, and where the Index is in its motion.
 */
export function useIndexMotion(open: boolean) {
  const cardRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const landingRef = useRef<HTMLDivElement>(null);
  const motionAllowed = useMotionAllowed();
  const desktop = useDesktop();

  // Start at rest in the requested state, so loading open doesn't animate
  const [phase, dispatch] = useReducer<IndexPhase, [IndexPhaseEvent]>(
    nextIndexPhase,
    open ? "open" : "closed",
  );

  // Follow open and close requests
  useEffect(() => {
    dispatch({ type: open ? "open" : "close", animate: motionAllowed });
  }, [open, motionAllowed]);

  const refs = {
    card: cardRef,
    head: headRef,
    body: bodyRef,
    panel: panelRef,
    landing: landingRef,
  };
  usePhaseTimelines(phase, desktop, refs, dispatch);

  return {
    cardRef,
    headRef,
    bodyRef,
    panelRef,
    landingRef,
    motion: toIndexMotion(phase),
  };
}
