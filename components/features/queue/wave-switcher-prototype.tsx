"use client";

/**
 * PROTOTYPE, throwaway: floating bar that cycles the Queue's track shape via
 * `?path=`. The lagged waves are still reachable with `?wave=` in the URL.
 */

// React and Next.js
import { useEffect, useState } from "react";

// Local modules
import { PATH_KINDS, PATH_NAMES, type PathKind } from "./path-prototype";
import { WAVE_KINDS, type WaveKind } from "./wave-prototype";

/**
 * Reads a value from a URL param once after hydration, if it is one of the allowed values.
 *
 * @param name - The search param.
 * @param allowed - Values it may take; the first is the fallback.
 * @returns The value and its setter.
 */
function useParam<T extends string>(name: string, allowed: T[]) {
  const [value, setValue] = useState<T>(allowed[0]);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get(name);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- prototype: read the URL once after hydration
    if (allowed.includes(param as T)) setValue(param as T);
  }, [name, allowed]);

  return [value, setValue] as const;
}

/**
 * The prototype variant: the track shape (cycled by the bar or [ and ]) and the wave (URL only).
 *
 * @returns The path, the wave, and a setter that steps the path forward (1) or back (-1).
 */
export function useWaveVariant() {
  const [path, setPath] = useParam<PathKind>("path", PATH_KINDS);
  const [wave] = useParam<WaveKind>("wave", WAVE_KINDS);

  const step = (by: number) => {
    const index = PATH_KINDS.indexOf(path);
    const next =
      PATH_KINDS[(index + by + PATH_KINDS.length) % PATH_KINDS.length];
    const url = new URL(window.location.href);
    url.searchParams.set("path", next);
    window.history.replaceState(null, "", url);
    setPath(next);
  };

  // Arrow keys already drive the Queue, so the switcher uses [ and ]
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]")) return;
      if (event.key === "[") step(-1);
      if (event.key === "]") step(1);
    };
    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  });

  return { path, kind: wave, step };
}

/**
 * The floating bar: previous, the current path's name, next. Hidden in production.
 *
 * @param props.path - The current track shape.
 * @param props.step - Steps the path forward (1) or back (-1).
 * @returns The bar, or nothing in production.
 */
export function WaveSwitcher({
  path,
  step,
}: {
  path: PathKind;
  step: (by: number) => void;
}) {
  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-[2000] flex -translate-x-1/2 items-center gap-3 rounded-full bg-black px-4 py-2 font-mono text-xs text-white shadow-lg">
      <button type="button" onClick={() => step(-1)} aria-label="Previous path">
        ←
      </button>
      <span>
        {path} · {PATH_NAMES[path]}
      </span>
      <button type="button" onClick={() => step(1)} aria-label="Next path">
        →
      </button>
      <span className="opacity-50">[ / ]</span>
    </div>
  );
}
