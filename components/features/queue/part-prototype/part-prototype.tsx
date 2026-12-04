"use client";
// PROTOTYPE: throwaway. Variant switcher, pointer tracking and targeting overlay for the refined Part.

import { useEffect, useRef, useState, type RefObject } from "react";

import type { HoverState } from "../queue-hover";
import type { QueueCard } from "../queue-layout";
import type { QueueConfig } from "../config";
import type { QueueControls } from "../use-queue-position";
import {
  pickCard,
  screenPoints,
  type Pick,
  type ScreenPoint,
} from "./targeting.prototype";
import {
  PROTOTYPE_VARIANTS,
  VARIANT_NAMES,
  type PrototypeVariant,
} from "./variant.prototype";

/** Reads and writes `?variant=`, defaulting to C. */
export function usePrototypeVariant() {
  const [variant, setVariant] = useState<PrototypeVariant>("C");
  const [debug, setDebug] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get("variant");
    if (PROTOTYPE_VARIANTS.includes(v as PrototypeVariant)) {
      setVariant(v as PrototypeVariant);
    }
    setDebug(params.has("debug"));
  }, []);

  const choose = (next: PrototypeVariant) => {
    const url = new URL(window.location.href);
    url.searchParams.set("variant", next);
    window.history.replaceState(null, "", url);
    setVariant(next);
  };

  return { variant, choose, debug };
}

/** Tracks the mouse pointer over the Queue root; null when it leaves. */
function usePointer(root: RefObject<HTMLElement | null>) {
  const pointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "touch")
        pointer.current = { x: e.clientX, y: e.clientY };
    };
    const leave = () => {
      pointer.current = null;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerover", move);
    el.addEventListener("pointerleave", leave);

    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerover", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [root]);

  return pointer;
}

/**
 * Each frame, targets a card from the pointer and the resting cards' on-screen
 * track, and reports it to the Queue's motion. Variant A skips targeting.
 */
export function usePartTargeting(input: {
  root: RefObject<HTMLElement | null>;
  rest: QueueCard[];
  config: QueueConfig;
  viewport: { width: number; height: number };
  controls: QueueControls;
  variant: PrototypeVariant;
}) {
  const pointer = usePointer(input.root);
  const last = useRef<string | null>(null);
  const points = screenPoints(input.rest, input.config, input.viewport);
  const pick =
    input.variant === "A"
      ? null
      : pickCard(pointer.current, points, input.config, last.current);
  const key = pick?.key ?? null;

  useEffect(() => {
    last.current = key;
    input.controls.proto({ variant: input.variant, key });
  });

  return { points, pick, pointer: pointer.current };
}

/** Draws the on-screen track, the hover band, the pointer's foot and a readout. */
export function TargetingOverlay(props: {
  points: ScreenPoint[];
  pick: Pick | null;
  pointer: { x: number; y: number } | null;
  hover: HoverState;
  config: QueueConfig;
  variant: PrototypeVariant;
}) {
  const { points, pick, pointer, hover, config } = props;
  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const fmt = (n: number | null | undefined) =>
    n === null || n === undefined ? "–" : n.toFixed(2);

  return (
    <>
      <svg
        className="pointer-events-none fixed inset-0 z-[2000] h-full w-full"
        aria-hidden
      >
        {points.slice(0, -1).map((p, i) => (
          <line
            key={p.key}
            x1={p.x}
            y1={p.y}
            x2={points[i + 1].x}
            y2={points[i + 1].y}
            stroke="rgba(0,160,255,0.12)"
            strokeWidth={(p.h + points[i + 1].h) * config.protoBand}
            strokeLinecap="round"
          />
        ))}
        <polyline
          points={line}
          fill="none"
          stroke="rgb(0,160,255)"
          strokeWidth={1}
        />
        {points.map((p) => (
          <g key={p.key}>
            <circle
              cx={p.x}
              cy={p.y}
              r={p.key === pick?.key ? 6 : 3}
              fill={p.key === pick?.key ? "rgb(255,80,0)" : "rgb(0,160,255)"}
            />
            <text x={p.x + 6} y={p.y - 6} fontSize={10} fill="rgb(0,160,255)">
              {p.key}
            </text>
          </g>
        ))}
        {pointer && pick?.foot ? (
          <line
            x1={pointer.x}
            y1={pointer.y}
            x2={pick.foot.x}
            y2={pick.foot.y}
            stroke={pick.key ? "rgb(255,80,0)" : "rgb(150,150,150)"}
            strokeDasharray="3 3"
          />
        ) : null}
      </svg>
      <pre className="pointer-events-none fixed top-3 left-1/2 z-[2000] -translate-x-1/2 rounded bg-black/75 px-3 py-2 font-mono text-[11px] leading-4 text-white">
        {[
          `variant ${props.variant}`,
          `target  ${pick?.key ?? "–"}   t ${fmt(pick?.t)}`,
          `dist    ${fmt(pick?.dist)} / band ${fmt(pick?.band)}`,
          `hover   ${hover.key ?? "–"}   amount ${fmt(hover.amount)}`,
          `at      ${fmt(hover.at)}   v ${fmt(hover.atVelocity)}`,
        ].join("\n")}
      </pre>
    </>
  );
}

/** Floating bottom bar to cycle variants; `[` and `]` too, since arrows drive the Queue. */
export function PrototypeSwitcher(props: {
  variant: PrototypeVariant;
  choose: (v: PrototypeVariant) => void;
}) {
  const { variant, choose } = props;
  const index = PROTOTYPE_VARIANTS.indexOf(variant);
  const step = (by: number) =>
    choose(
      PROTOTYPE_VARIANTS[
        (index + by + PROTOTYPE_VARIANTS.length) % PROTOTYPE_VARIANTS.length
      ],
    );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "[") step(-1);
      if (e.key === "]") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-[2001] flex -translate-x-1/2 items-center gap-3 rounded-full bg-black px-2 py-1.5 font-mono text-xs text-white shadow-lg">
      <button
        type="button"
        className="rounded-full px-2 py-1 hover:bg-white/20"
        onClick={() => step(-1)}
      >
        ←
      </button>
      <span>
        {variant} ({VARIANT_NAMES[variant]})
      </span>
      <button
        type="button"
        className="rounded-full px-2 py-1 hover:bg-white/20"
        onClick={() => step(1)}
      >
        →
      </button>
    </div>
  );
}
