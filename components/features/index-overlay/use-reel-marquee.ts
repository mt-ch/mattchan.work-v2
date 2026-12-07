"use client";

// React and Next.js
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

// Third-party libraries
import { gsap } from "gsap";

// Shared modules
import { useMotionAllowed } from "@/lib/motion/use-motion-allowed";

// Local modules
import { advanceReel, reelCopies } from "./reel-marquee";
import { reelMotionConfig } from "./reel-motion-config";

/**
 * Measures one copy of the Reel's frames and the Reel's width, and keeps the
 * copy count in step as either resizes.
 *
 * @param reel - Ref to the Reel's scroller; each child is one copy.
 * @param enabled - Whether the marquee runs; one copy otherwise.
 * @returns How many copies to render, and one copy's width in px.
 */
function useCopies(reel: RefObject<HTMLDivElement | null>, enabled: boolean) {
  const [layout, setLayout] = useState({ copies: 1, setWidth: 0 });

  useLayoutEffect(() => {
    const el = reel.current;
    const first = el?.firstElementChild;
    if (!enabled || !el || !(first instanceof HTMLElement)) return;

    /** Reads the sizes and lays out enough copies to loop without a gap. */
    const measure = () => {
      const setWidth = first.offsetWidth;
      const copies = reelCopies(el.clientWidth, setWidth);
      setLayout((now) =>
        now.copies === copies && now.setWidth === setWidth
          ? now
          : { copies, setWidth },
      );
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(first);

    return () => observer.disconnect();
  }, [reel, enabled]);

  return enabled ? layout : { copies: 1, setWidth: 0 };
}

/**
 * Listens for the visitor scrolling or swiping the Reel themselves.
 *
 * @param el - The Reel's scroller.
 * @param onHold - Called while a finger is down.
 * @param onRelease - Called when the visitor lets go or scrolls by wheel.
 * @returns A function that stops listening.
 */
function watchVisitorScroll(
  el: HTMLElement,
  onHold: () => void,
  onRelease: () => void,
) {
  const events = [
    ["touchstart", onHold],
    ["touchend", onRelease],
    ["touchcancel", onRelease],
    ["wheel", onRelease],
  ] as const;
  for (const [type, handler] of events) {
    el.addEventListener(type, handler, { passive: true });
  }

  return () => {
    for (const [type, handler] of events) el.removeEventListener(type, handler);
  };
}

/**
 * Scrolls the Reel on every GSAP tick, stepping aside while the visitor
 * scrolls or swipes it and picking up from wherever they leave it.
 *
 * @param reel - Ref to the Reel's scroller.
 * @param setWidth - One copy's width in px.
 * @param enabled - Whether the marquee runs.
 */
function useMarqueeTicker(
  reel: RefObject<HTMLDivElement | null>,
  setWidth: number,
  enabled: boolean,
) {
  useEffect(() => {
    const el = reel.current;
    if (!enabled || !el) return;

    const { marqueeSpeed, resumeDelay } = reelMotionConfig;
    let offset = el.scrollLeft;
    let holding = false;
    let heldUntil = 0;

    /** Steps the marquee on, unless the visitor has the Reel. */
    const tick = (_time: number, deltaMs: number) => {
      if (holding || performance.now() < heldUntil) {
        offset = el.scrollLeft;
        return;
      }
      offset = advanceReel(offset, deltaMs / 1000, marqueeSpeed, setWidth);
      el.scrollLeft = offset;
    };
    gsap.ticker.add(tick);

    // Give the Reel back a moment after the visitor lets go, so momentum ends
    const stop = watchVisitorScroll(
      el,
      () => void (holding = true),
      () => {
        holding = false;
        heldUntil = performance.now() + resumeDelay * 1000;
      },
    );

    return () => {
      gsap.ticker.remove(tick);
      stop();
    };
  }, [reel, setWidth, enabled]);
}

/**
 * Runs the Reel's marquee: a slow, seamless horizontal scroll that loops by
 * laying copies of the frames end to end, at the speed set in config. The
 * visitor can still scroll or swipe it. Under reduced motion it stays still
 * with one copy, and scrolls only by hand.
 *
 * @returns A ref for the Reel's scroller, and how many copies of the frames to render inside it.
 */
export function useReelMarquee() {
  const reel = useRef<HTMLDivElement>(null);
  const enabled = useMotionAllowed();

  const { copies, setWidth } = useCopies(reel, enabled);
  useMarqueeTicker(reel, setWidth, enabled);

  return { reel, copies };
}
