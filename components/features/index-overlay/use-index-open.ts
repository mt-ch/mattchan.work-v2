"use client";

// React and Next.js
import { useCallback, useEffect, useRef, useState } from "react";

/** Search parameter that marks the Index as open. */
const INDEX_PARAM = "index";

/**
 * Reads whether the current URL opens the Index.
 *
 * @returns True when the URL has `?index`.
 */
function urlHasIndex(): boolean {
  return new URLSearchParams(window.location.search).has(INDEX_PARAM);
}

/**
 * The current URL with `?index` added or removed.
 *
 * @param open - Whether the Index should be open.
 * @returns The URL to push or replace.
 */
function urlWithIndex(open: boolean): string {
  const url = new URL(window.location.href);

  if (open) url.searchParams.set(INDEX_PARAM, "");
  else url.searchParams.delete(INDEX_PARAM);

  // Show `?index`, not `?index=`
  return url.toString().replace(`${INDEX_PARAM}=`, INDEX_PARAM);
}

/**
 * Whether the Index is open, kept in the URL's `?index` parameter so it can
 * be linked to and the back button closes it. Opening pushes a history entry;
 * closing goes back over that entry, or drops the parameter when the page was
 * loaded with it.
 *
 * @returns Whether the Index is open, and functions to open and close it.
 */
export function useIndexOpen() {
  const [open, setOpen] = useState(false);
  const pushed = useRef(false);

  // Follow the URL on load and on back and forward
  useEffect(() => {
    const sync = () => {
      setOpen(urlHasIndex());
      pushed.current = false;
    };

    sync();
    window.addEventListener("popstate", sync);

    return () => window.removeEventListener("popstate", sync);
  }, []);

  const openIndex = useCallback(() => {
    if (urlHasIndex()) return;

    window.history.pushState(null, "", urlWithIndex(true));
    pushed.current = true;
    setOpen(true);
  }, []);

  const closeIndex = useCallback(() => {
    if (!urlHasIndex()) return;

    // Going back keeps the history free of a second Landing entry
    if (pushed.current) {
      window.history.back();
      return;
    }

    window.history.replaceState(null, "", urlWithIndex(false));
    setOpen(false);
  }, []);

  return { open, openIndex, closeIndex };
}
