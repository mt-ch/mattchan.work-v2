"use client";

// React and Next.js
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Waits for the pointer to stay on one row before acting on it, so brushing
 * past rows on the way to another acts on none of them. Hovering another row
 * restarts the wait for that row; hovering the row already acted on does
 * nothing until the wait is cancelled.
 *
 * @param onIntent - Called with the row's key once the wait passes; must be stable.
 * @param delayMs - How long the pointer must stay on a row, in ms.
 * @returns The row being waited on, and callbacks to hover a row and to cancel.
 */
export function useHoverIntent(
  onIntent: (key: string) => void,
  delayMs: number,
) {
  const [pending, setPending] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  // The row waited on or already acted on, so moving within it changes nothing
  const target = useRef<string | null>(null);

  /** Drops any wait, and forgets the row acted on so hovering it acts again. */
  const cancel = useCallback(() => {
    window.clearTimeout(timer.current);
    target.current = null;
    setPending(null);
  }, []);

  /**
   * Starts waiting on a row, unless it's the one already waited on or acted on.
   *
   * @param key - The hovered row's key.
   */
  const hover = useCallback(
    (key: string) => {
      if (target.current === key) return;

      window.clearTimeout(timer.current);
      target.current = key;
      setPending(key);
      timer.current = window.setTimeout(() => {
        setPending(null);
        onIntent(key);
      }, delayMs);
    },
    [onIntent, delayMs],
  );

  // Drop any wait on unmount
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { pending, hover, cancel };
}
