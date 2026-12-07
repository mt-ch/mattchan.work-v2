"use client";

// React and Next.js
import { useEffect, useLayoutEffect, useReducer, useRef } from "react";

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
} from "./index-phase";

gsap.registerPlugin(Flip);

/** Seconds the card takes to grow from its collapsed size. */
const GROW_DURATION = 0.5;

/** Seconds the right panel takes to fade and slide in after the card. */
const PANEL_DURATION = 0.35;

/** Px the right panel slides in from. */
const PANEL_OFFSET = 32;

/** The Index dialog, found by its accessible name. */
const INDEX_DIALOG = 'dialog[aria-label="Index"]';

/**
 * Builds the paused open timeline: the expanded card grows from the collapsed
 * card's box (GSAP Flip), then the right panel fades and slides in. Playing it
 * opens the Index; reversing it closes it.
 *
 * @param dialog - The Index dialog, already shown so it can be measured.
 * @param origin - The collapsed Identity card's box to grow from.
 * @param settle - Called when the timeline reaches its open or closed end.
 * @returns The paused timeline, at its closed end.
 */
function buildIndexTimeline(
  dialog: HTMLDialogElement,
  origin: HTMLElement,
  settle: (at: "open" | "closed") => void,
): gsap.core.Timeline {
  // The expanded card is marked; everything else in the dialog is the right panel
  const card = dialog.querySelector<HTMLElement>("[data-index-card]");
  const panels = Array.from(dialog.children).filter((el) => el !== card);

  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.inOut" },
    onComplete: () => settle("open"),
    onReverseComplete: () => settle("closed"),
  });

  if (card) {
    const collapsed = Flip.fit(card, origin, { scale: false, getVars: true });
    timeline.from(card, { ...collapsed, duration: GROW_DURATION });
  }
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
  settle: (at: "open" | "closed") => void,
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
 * Animates the Index opening and closing, and decides when it's on screen.
 * The card grows in place, then the right panel fades in; closing reverses
 * it. Interrupting reverses mid-way. Without motion (reduced motion, or below
 * desktop) it switches instantly.
 *
 * @param open - Whether the Index is requested open.
 * @returns A ref for the collapsed card's wrapper (`origin`; the card is its
 * first child and is grown from), and
 * whether the Index dialog should be shown, which stays true while closing.
 */
export function useIndexMotion(open: boolean) {
  const origin = useRef<HTMLDivElement>(null);
  const motionAllowed = useMotionAllowed();
  const desktop = useDesktop();
  const animate = motionAllowed && desktop;

  const [phase, dispatch] = useReducer<IndexPhase, [IndexPhaseEvent]>(
    nextIndexPhase,
    "closed",
  );
  const timeline = useRef<gsap.core.Timeline | null>(null);

  // Follow open and close requests
  useEffect(() => {
    dispatch({ type: open ? "open" : "close", animate });
  }, [open, animate]);

  // Layout effect so the card's collapsed size applies before the first paint
  useLayoutEffect(() => {
    const settle = (at: "open" | "closed") => dispatch({ type: "settled", at });

    // At rest: drop the timeline and its inline styles
    if (phase === "open" || phase === "closed") {
      timeline.current?.revert();
      timeline.current = null;
      return;
    }

    // Grow from the card itself; its wrapper stretches with the grid row
    const dialog = document.querySelector<HTMLDialogElement>(INDEX_DIALOG);
    const from = origin.current?.firstElementChild;
    if (!dialog || !(from instanceof HTMLElement)) {
      settle(phase === "opening" ? "open" : "closed");
      return;
    }

    const build = () => buildIndexTimeline(dialog, from, settle);
    timeline.current = runToward(timeline.current, build, phase, settle);
  }, [phase]);

  // Stop any motion on unmount
  useEffect(() => () => void timeline.current?.kill(), []);

  return { origin, shown: isIndexShown(phase) };
}
