// React and Next.js
import { useEffect, useState } from "react";

// Local modules
import { queueConfig, type QueueConfig } from "./config";

/**
 * The Queue's effective config: the code defaults, plus a live tuning panel
 * only when `?debug` is in the URL. The panel always opens on the defaults.
 *
 * @returns The config to render with; a new object whenever the panel changes it.
 */
export function useQueueConfig(): QueueConfig {
  const [config, setConfig] = useState<QueueConfig>(queueConfig);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("debug")) return;

    // Edit a private copy in place; publish a fresh copy to re-render
    const live = { ...queueConfig };
    const publish = () => setConfig({ ...live });
    publish();

    // The panel is a dynamic import, so it never loads without `?debug`
    let close: (() => void) | undefined;
    let cancelled = false;
    void import("./debug-panel").then(async ({ openQueueDebugPanel }) => {
      const dispose = await openQueueDebugPanel(live, publish);
      if (cancelled) dispose();
      else close = dispose;
    });

    return () => {
      cancelled = true;
      close?.();
    };
  }, []);

  return config;
}
