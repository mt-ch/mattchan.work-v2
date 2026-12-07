"use client";

// React and Next.js
import {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  type RefObject,
} from "react";

// Third-party libraries
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";

// Shared modules
import { useDesktop } from "@/lib/motion/use-desktop";
import { useMotionAllowed } from "@/lib/motion/use-motion-allowed";

// Local modules
import {
  isIndexShown,
  nextIndexPhase,
  type IndexPhase,
  type IndexPhaseEvent,
  type IndexRest,
} from "./index-phase";

gsap.registerPlugin(Flip);

/** Seconds the card takes to grow from its collapsed size. */
const GROW_DURATION = 0.5;

/** Seconds the right panel takes to fade and slide in after the card. */
const PANEL_DURATION = 0.35;

/** Px the right panel slides in from. */
const PANEL_OFFSET = 32;

/** The elements the open motion moves. */
type IndexMotionTargets = {
  /** The Index dialog, already shown so it can be measured. */
  dialog: HTMLDialogElement;
  /** The expanded card; every other child of the dialog is the right panel. */
  card: HTMLElement;
  /** The collapsed Identity card's box to grow from. */
  origin: HTMLElement;
};

/**
 * Builds the paused open timeline: the expanded card grows from the collapsed
 * card's box (GSAP Flip), then the right panel fades and slides in. Playing it
 * opens the Index; reversing it closes it.
 *
 * @param targets - The dialog, expanded card and collapsed card.
 * @param settle - Called when the timeline reaches its open or closed end.
 * @returns The paused timeline, at its closed end.
 */
function buildIndexTimeline(
  { dialog, card, origin }: IndexMotionTargets,
  settle: (at: IndexRest) => void,
): gsap.core.Timeline {
  const panels = Array.from(dialog.children).filter((el) => el !== card);

  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.inOut" },
    onComplete: () => settle("open"),
    onReverseComplete: () => settle("closed"),
  });

  const collapsed = Flip.fit(card, origin, { scale: false, getVars: true });
  timeline.from(card, { ...collapsed, duration: GROW_DURATION });
  if (panels.length > 0) {
    timeline.from(panels, {
      autoAlpha: 0,
      x: PANEL_OFFSET,
      duration: PANEL_DURATION,
    });
  }

  return timeline;
}

/**
 * Runs the open timeline toward the phase's end, building it if needed. A
 * timeline already at that end settles straight away, since GSAP fires no
 * callback for a move of zero.
 *
 * @param timeline - The current timeline, or null when none is running.
 * @param build - Builds a fresh timeline at its closed end.
 * @param phase - `opening` or `closing`.
 * @param settle - Called when the timeline reaches an end.
 * @returns The timeline now running.
 */
function runToward(
  timeline: gsap.core.Timeline | null,
  build: () => gsap.core.Timeline,
  phase: "opening" | "closing",
  settle: (at: IndexRest) => void,
): gsap.core.Timeline {
  const tl = timeline ?? build();

  if (phase === "opening") {
    if (tl.progress() === 1) settle("open");
    else tl.play();
    return tl;
  }

  // Closing from rest: start from the open end
  if (!timeline) tl.progress(1);
  if (tl.progress() === 0) settle("closed");
  else tl.reverse();
  return tl;
}

/**
 * Finishes the close at once when the browser closes the dialog itself (as
 * on a second Esc it won't let the page hold open), since a close motion on a
 * hidden dialog would leave it unable to reopen until it ends.
 *
 * @param dialog - Ref to the Index dialog.
 * @param dispatch - Moves the Index between phases.
 */
function useNativeCloseFinishes(
  dialog: RefObject<HTMLDialogElement | null>,
  dispatch: (event: IndexPhaseEvent) => void,
) {
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;

    /** Snaps closed, unless the dialog was shown again before this event ran. */
    const handleClose = () => {
      if (!el.open) dispatch({ type: "close", animate: false });
    };
    el.addEventListener("close", handleClose);

    return () => el.removeEventListener("close", handleClose);
  }, [dialog, dispatch]);
}

/**
 * Animates the Index opening and closing, and decides when it's on screen.
 * The card grows in place, then the right panel fades in; closing reverses
 * it. Interrupting reverses mid-way. Without motion (reduced motion, or below
 * desktop) it switches instantly, as it does when the page loads open.
 *
 * @param open - Whether the Index is requested open.
 * @returns Refs for the collapsed card's wrapper (`origin`; the card is its
 * first child and is grown from), the Index dialog and its expanded card,
 * whether the Index should be shown (still true while closing), and whether
 * it has settled open with its open motion finished.
 */
export function useIndexMotion(open: boolean) {
  const origin = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLElement>(null);
  const motionAllowed = useMotionAllowed();
  const desktop = useDesktop();
  const animate = motionAllowed && desktop;

  // Start at rest in the requested state, so loading open doesn't animate
  const [phase, dispatch] = useReducer<IndexPhase, [IndexPhaseEvent]>(
    nextIndexPhase,
    open ? "open" : "closed",
  );
  const timeline = useRef<gsap.core.Timeline | null>(null);
  useNativeCloseFinishes(dialog, dispatch);

  // Follow open and close requests
  useEffect(() => {
    dispatch({ type: open ? "open" : "close", animate });
  }, [open, animate]);

  // Layout effect so the card's collapsed size applies before the first paint
  useLayoutEffect(() => {
    /** Reports that the timeline reached an end. */
    const settle = (at: IndexRest) => dispatch({ type: "settled", at });

    // At rest: drop the timeline and its inline styles
    if (phase === "open" || phase === "closed") {
      timeline.current?.revert();
      timeline.current = null;
      return;
    }

    // Grow from the card itself; its wrapper stretches with the grid row
    const from = origin.current?.firstElementChild;
    if (!dialog.current || !card.current || !(from instanceof HTMLElement)) {
      settle(phase === "opening" ? "open" : "closed");
      return;
    }

    const targets = {
      dialog: dialog.current,
      card: card.current,
      origin: from,
    };
    /** Builds a fresh timeline for these targets, at its closed end. */
    const build = () => buildIndexTimeline(targets, settle);
    timeline.current = runToward(timeline.current, build, phase, settle);
  }, [phase]);

  // Stop any motion on unmount
  useEffect(() => () => void timeline.current?.kill(), []);

  const shown = isIndexShown(phase);
  return { origin, dialog, card, shown, settled: phase === "open" };
}
