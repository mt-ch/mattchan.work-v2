"use client";

// React and Next.js
import { useEffect, useState } from "react";

// Shared modules
import { useDesktop } from "@/lib/motion/use-desktop";
import { useMotionAllowed } from "@/lib/motion/use-motion-allowed";

// Local modules
import { reelConfig } from "./config";

/**
 * Tracks whether the browser tab is visible.
 *
 * @returns False while the tab is hidden.
 */
function usePageVisible() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    /** Reads whether the tab is visible now. */
    const sync = () => setVisible(document.visibilityState !== "hidden");

    sync();
    document.addEventListener("visibilitychange", sync);

    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  return visible;
}

/**
 * Tracks whether an element is on screen, while watching is enabled.
 *
 * @param element - The element to watch, or null before it mounts.
 * @param enabled - Whether to watch at all.
 * @returns True while the element is on screen; false while not watching.
 */
function useInView(element: Element | null, enabled: boolean) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!enabled || !element) return;

    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      setInView(false);
    };
  }, [element, enabled]);

  return inView;
}

/**
 * The Project list cycle's timer: calls `onTick` once every dwell while the
 * cycle should run: when the caller says so, motion is allowed, the tab is
 * visible and, below `lg`, the list is on screen. Each time it starts running again it waits a full dwell.
 *
 * @param list - The Project list element, or null before it mounts.
 * @param running - Whether the caller wants the cycle to run.
 * @param onTick - Moves the cycle on; must be stable across renders.
 */
export function useCycleTimer(
  list: Element | null,
  running: boolean,
  onTick: () => void,
) {
  const motionAllowed = useMotionAllowed();
  const desktop = useDesktop();
  const visible = usePageVisible();
  const inView = useInView(list, !desktop);
  const ticking = running && motionAllowed && visible && (desktop || inView);

  useEffect(() => {
    if (!ticking) return;

    const id = window.setInterval(onTick, reelConfig.dwellMs);

    return () => window.clearInterval(id);
  }, [ticking, onTick]);
}
