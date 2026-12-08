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
  settleIndexMotion,
  type IndexMotionTargets,
} from "./index-motion-targets";
import {
  nextIndexPhase,
  toIndexMotion,
  type IndexPhase,
  type IndexPhaseEvent,
  type IndexRest,
} from "./index-phase";
import { buildCloseTimeline } from "./index-close-timeline";
import { buildOpenTimeline } from "./index-open-timeline";

/** Refs to the Index's own elements that its motion moves. */
export type IndexLayerRefs = {
  /** The Identity card. */
  card: RefObject<HTMLElement | null>;
  /** The card's collapsed contents. */
  head: RefObject<HTMLDivElement | null>;
  /** About and the New piece, unfolding below the head. */
  body: RefObject<HTMLDivElement | null>;
  /** The Project list's section. */
  panel: RefObject<HTMLElement | null>;
};

/** Refs to every element the Index's motion moves, the Landing behind included. */
type IndexMotionRefs = IndexLayerRefs & {
  /** The Landing behind the Index. */
  landing: RefObject<HTMLDivElement | null>;
};

/** How the Index's motion runs in this browser. */
type MotionSettings = {
  /** Whether the desktop choreography runs. */
  desktop: boolean;
  /** Whether motion is allowed, rather than reduced. */
  motionAllowed: boolean;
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
 * everything is. At rest, it settles everything in place, keeping the
 * Landing eased back on desktop while the Index is open.
 *
 * @param phase - Where the Index is in its motion.
 * @param settings - Whether the desktop choreography runs and motion is allowed.
 * @param refs - Refs to the elements the motion moves.
 * @param dispatch - Reports when a timeline reaches its end.
 */
function usePhaseTimelines(
  phase: IndexPhase,
  { desktop, motionAllowed }: MotionSettings,
  refs: IndexMotionRefs,
  dispatch: ActionDispatch<[IndexPhaseEvent]>,
) {
  const timeline = useRef<gsap.core.Timeline | null>(null);
  // The refs object is new each render but its refs never change
  const refsAtMount = useRef(refs);

  // Layout effect so each phase's starting styles apply before it paints
  useLayoutEffect(() => {
    const targets = readTargets(refsAtMount.current);
    const interrupted = timeline.current;
    interrupted?.kill();
    timeline.current = null;

    if (phase === "open" || phase === "closed") {
      const easedBack = phase === "open" && desktop && motionAllowed;
      if (targets) settleIndexMotion(targets, easedBack);
      return;
    }

    // Without a card there is nothing to move, so arrive at once
    const end: IndexRest = phase === "opening" ? "open" : "closed";
    const onDone = () => dispatch({ type: "settled", at: end });
    if (!targets) return onDone();

    const build = phase === "opening" ? buildOpenTimeline : buildCloseTimeline;
    const fromRest = !interrupted;
    timeline.current = build(targets, { desktop, fromRest, onDone });
  }, [phase, desktop, motionAllowed, dispatch]);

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
 * @returns Refs for the layer's card, its head and unfolding body and the
 * Project list's section; a ref for the Landing behind it; and where the
 * Index is in its motion.
 */
export function useIndexMotion(open: boolean) {
  const layerRefs: IndexLayerRefs = {
    card: useRef<HTMLElement>(null),
    head: useRef<HTMLDivElement>(null),
    body: useRef<HTMLDivElement>(null),
    panel: useRef<HTMLElement>(null),
  };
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

  const refs = { ...layerRefs, landing: landingRef };
  usePhaseTimelines(phase, { desktop, motionAllowed }, refs, dispatch);

  return { layerRefs, landingRef, motion: toIndexMotion(phase) };
}
