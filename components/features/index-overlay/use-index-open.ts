"use client";

// React and Next.js
import { useCallback, useEffect, useState } from "react";

/** Search parameter that marks the Index as open. */
const INDEX_PARAM = "index";

/** Key in `history.state` marking an entry the Index pushed when it opened. */
const PUSHED_KEY = "indexPushed";

/**
 * Reads whether the current URL opens the Index.
 *
 * @returns True when the URL has `?index`.
 */
function urlHasIndex(): boolean {
  return new URLSearchParams(window.location.search).has(INDEX_PARAM);
}

/**
 * Reads whether the current history entry is one the Index pushed, so a
 * Landing entry sits just before it. The mark lives in the entry itself, so
 * it survives going back and forward over it.
 *
 * @returns True when the entry was pushed by opening the Index.
 */
function entryWasPushed(): boolean {
  const state: unknown = window.history.state;

  return typeof state === "object" && state !== null && PUSHED_KEY in state;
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
 * @param initialOpen - Whether the page was requested with `?index`, so the
 * first render already matches the URL.
 * @returns Whether the Index is open, and functions to open and close it.
 */
export function useIndexOpen(initialOpen: boolean) {
  const [open, setOpen] = useState(initialOpen);

  // Follow the URL on back and forward
  useEffect(() => {
    /** Matches the open state to the URL after a history move. */
    const sync = () => setOpen(urlHasIndex());

    window.addEventListener("popstate", sync);

    return () => window.removeEventListener("popstate", sync);
  }, []);

  /** Opens the Index, pushing a marked `?index` history entry. */
  const openIndex = useCallback(() => {
    if (urlHasIndex()) return;

    window.history.pushState({ [PUSHED_KEY]: true }, "", urlWithIndex(true));
    setOpen(true);
  }, []);

  /**
   * Closes the Index: back over its own entry, so the history keeps no second
   * Landing entry, or drops `?index` from an entry it didn't push.
   */
  const closeIndex = useCallback(() => {
    if (!urlHasIndex()) return;

    if (entryWasPushed()) {
      window.history.back();
      return;
    }

    window.history.replaceState(null, "", urlWithIndex(false));
    setOpen(false);
  }, []);

  return { open, openIndex, closeIndex };
}
