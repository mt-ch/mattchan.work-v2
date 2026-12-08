"use client";

// React and Next.js
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

// Third-party libraries
import { gsap } from "gsap";

// Shared modules
import { useMotionAllowed } from "@/lib/motion/use-motion-allowed";

// Local modules
import { INDEX_EASE, indexMotionConfig, toSeconds } from "./motion-config";

/**
 * Builds one timeline moving every row at once: the closing rows shrink to
 * nothing while the opening row grows to its natural height, with the same
 * duration and ease, so their heights add up to the same total throughout.
 * Each row moves on from wherever it is, so a change mid-motion never jumps.
 *
 * @param opening - The opening row's Reel wrapper, or undefined when none opens.
 * @param closing - The closing rows' Reel wrappers.
 * @param onDone - Called once every row has finished moving.
 * @returns The running timeline.
 */
function buildRowTimeline(
  opening: HTMLElement | undefined,
  closing: HTMLElement[],
  onDone: () => void,
) {
  const { durationMs, reelRisePx } = indexMotionConfig.rows;
  const timeline = gsap.timeline({
    defaults: { duration: toSeconds(durationMs), ease: INDEX_EASE },
    onComplete: onDone,
  });

  closing.forEach((el) => timeline.to(el, { height: 0 }, 0));
  if (!opening) return timeline;

  // A row reopening mid-close grows from where it is; a new one from nothing
  const fresh = !opening.style.height;
  const from = fresh ? 0 : opening.offsetHeight;
  timeline.fromTo(
    opening,
    { height: from },
    { height: "auto", clearProps: "height" },
    0,
  );

  // The Reel fades in and rises as its row opens, or finishes doing so
  const reel = opening.firstElementChild;
  if (!reel) return timeline;
  const settled = { opacity: 1, y: 0, clearProps: "opacity,transform" };
  if (fresh) timeline.fromTo(reel, { opacity: 0, y: reelRisePx }, settled, 0);
  else timeline.to(reel, settled, 0);

  return timeline;
}

/**
 * Moves the Project list's rows open and closed together on one timeline as
 * the open row changes, keeping a closing row's Reel mounted until it has
 * shrunk away. The row open at first doesn't grow. Under reduced motion rows
 * swap instantly.
 *
 * @param open - Key of the open row, or null.
 * @returns A callback ref for each row's Reel wrapper, by key, and whether a
 * row's Reel should be rendered.
 */
export function useRowMotion(open: string | null) {
  const wrappers = useRef(new Map<string, HTMLElement>());
  const timeline = useRef<gsap.core.Timeline | null>(null);
  // The open row the rows last moved for
  const movedFor = useRef(open);
  const motionAllowed = useMotionAllowed();

  // Keep closing rows' Reels until the timeline finishes
  const [prevOpen, setPrevOpen] = useState(open);
  const [closing, setClosing] = useState<string[]>([]);
  if (open !== prevOpen) {
    setPrevOpen(open);
    const still = closing.filter((key) => key !== open && key !== prevOpen);
    setClosing(motionAllowed && prevOpen ? [...still, prevOpen] : []);
  }

  // Layout effect so a newly mounted Reel starts collapsed before it paints
  useLayoutEffect(() => {
    if (movedFor.current === open) return;
    movedFor.current = open;

    timeline.current?.kill();
    timeline.current = null;
    if (!motionAllowed) return;

    const opening = open ? wrappers.current.get(open) : undefined;
    const shrinking = closing.flatMap((key) => wrappers.current.get(key) ?? []);
    timeline.current = buildRowTimeline(opening, shrinking, () =>
      setClosing([]),
    );
  }, [open, closing, motionAllowed]);

  // Stop any motion on unmount
  useEffect(() => () => void timeline.current?.kill(), []);

  /**
   * Makes the callback ref that tracks one row's Reel wrapper.
   *
   * @param key - The row's key.
   * @returns A callback ref for the row's Reel wrapper.
   */
  const wrapperRef = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (el) wrappers.current.set(key, el);
      else wrappers.current.delete(key);
    },
    [],
  );

  /**
   * Whether a row's Reel should be rendered: it's open, or still shrinking.
   *
   * @param key - The row's key.
   * @returns True while the row is open or closing.
   */
  const rendered = (key: string) => key === open || closing.includes(key);

  return { wrapperRef, rendered };
}
