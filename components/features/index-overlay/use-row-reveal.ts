"use client";

// React and Next.js
import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Third-party libraries
import { gsap } from "gsap";

// Shared modules
import { useMotionAllowed } from "@/lib/motion/use-motion-allowed";

// Local modules
import { reelConfig } from "./config";

/** Easing for a row growing or shrinking. */
const ROW_EASE = "power3.inOut";

/**
 * Tweens a row's Reel wrapper toward open or closed. Opening grows from
 * wherever a close left off (or from nothing) to its natural height.
 *
 * @param el - The wrapper whose height moves.
 * @param open - Whether to grow open or shrink closed.
 * @param onClosed - Called once a close finishes.
 * @returns The running tween.
 */
function tweenRow(el: HTMLElement, open: boolean, onClosed: () => void) {
  // GSAP takes seconds
  const duration = reelConfig.rowDurationMs / 1000;

  if (!open) {
    return gsap.to(el, {
      height: 0,
      duration,
      ease: ROW_EASE,
      onComplete: onClosed,
    });
  }

  const from = el.style.height ? el.offsetHeight : 0;
  return gsap.fromTo(
    el,
    { height: from },
    { height: "auto", duration, ease: ROW_EASE, clearProps: "height" },
  );
}

/**
 * Animates a Project list row's Reel open and closed by height, keeping the
 * Reel mounted until a close finishes. A row that starts open doesn't grow.
 * Under reduced motion rows swap instantly.
 *
 * @param open - Whether the row is open.
 * @returns A ref for the wrapper whose height moves, and whether to render the Reel.
 */
export function useRowReveal(open: boolean) {
  const wrapper = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const last = useRef(open);
  const motionAllowed = useMotionAllowed();

  // Keep a closing row's Reel until its close finishes
  const [prevOpen, setPrevOpen] = useState(open);
  const [closing, setClosing] = useState(false);
  if (open !== prevOpen) {
    setPrevOpen(open);
    setClosing(!open && motionAllowed);
  }

  // Layout effect so a newly mounted Reel starts collapsed before it paints
  useLayoutEffect(() => {
    const el = wrapper.current;
    if (last.current === open) return;
    last.current = open;

    tween.current?.kill();
    tween.current = null;
    if (!el || !motionAllowed) return;

    tween.current = tweenRow(el, open, () => setClosing(false));
  }, [open, motionAllowed]);

  // Stop any motion on unmount
  useEffect(() => () => void tween.current?.kill(), []);

  return { wrapper, rendered: open || closing };
}
