"use client";

// React and Next.js
import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";

// Shared modules
import { TileVideo } from "@/components/ui/tile-video";
import { useDesktop } from "@/lib/motion/use-desktop";
import { useMotionAllowed } from "@/lib/motion/use-motion-allowed";

// Local modules
import { QueueCaptions } from "./queue-captions";
import type { Piece } from "./queue-data";
import type { QueueConfig } from "./config";
import type { QueueControls } from "./queue-core";
import { layoutQueue, type QueueCard } from "./queue-layout";
import { stagePerspective, type Viewport } from "./queue-stage";
import { pickQueuePlaying } from "./queue-video";
import { resolveConfig } from "./resolve-config";
import { useQueueConfig } from "./use-queue-config";
import { useQueueInput, useQueueTargeting } from "./use-queue-input";
import type { QueueReading } from "./queue-tick";
import { useQueuePosition } from "./use-queue-position";

/** Viewport assumed until the real size is measured on the client. */
const DEFAULT_VIEWPORT = { width: 1440, height: 900 };

/**
 * Tracks the viewport size, so the layout can size cards from it.
 *
 * @returns The viewport width and height in px.
 */
function useViewport() {
  const [viewport, setViewport] = useState(DEFAULT_VIEWPORT);

  useLayoutEffect(() => {
    const measure = () =>
      setViewport({ width: window.innerWidth, height: window.innerHeight });

    measure();
    window.addEventListener("resize", measure);

    return () => window.removeEventListener("resize", measure);
  }, []);

  return viewport;
}

/**
 * A ref for the Queue's root element, with input wired to it.
 *
 * @param controls - What input does to the Queue's motion.
 * @param config - Queue config.
 * @param height - Viewport height in px.
 * @returns The ref to put on the root element.
 */
function useQueueRoot(
  controls: QueueControls,
  config: QueueConfig,
  height: number,
) {
  const root = useRef<HTMLDivElement>(null);
  useQueueInput(root, controls, config, height);

  return root;
}

/**
 * Lays out the cards for the pieces at a position.
 *
 * @param pieces - Playground pieces.
 * @param config - Queue config.
 * @param reading - The position, speed, bend and hover effect of this frame.
 * @param viewport - Viewport size in px.
 * @param reduced - True under reduced motion.
 * @returns The visible cards.
 */
function layoutPieces(
  pieces: Piece[],
  config: QueueConfig,
  reading: QueueReading,
  viewport: { width: number; height: number },
  reduced: boolean,
) {
  return layoutQueue({
    count: pieces.length,
    orientations: pieces.map((piece) => piece.orientation),
    config,
    position: reading.position,
    velocity: reduced ? 0 : reading.speed,
    bend: reading.bend,
    viewport,
    hover: reading.hover,
    reduced,
  });
}

/**
 * The CSS transform that places a card.
 *
 * @param card - Where and how to draw the card.
 * @returns The transform value.
 */
function cardTransform(card: QueueCard): string {
  return `translate3d(${card.x}px, ${card.y}px, ${card.z}px) skewY(${card.skewY}deg) rotateY(${card.rotateY}deg) skewX(${card.skew}deg) scale(${card.scale})`;
}

/**
 * One card of the Queue: the piece's poster, linking to its Project.
 *
 * @param props.card - Where and how to draw the card.
 * @param props.piece - The piece the card shows.
 * @param props.playing - Whether the card's video should play; otherwise only the poster shows.
 * @returns The positioned card.
 */
function QueueItem({
  card,
  piece,
  playing,
}: {
  card: QueueCard;
  piece: Piece;
  playing: boolean;
}) {
  return (
    <Link
      href={`/work/${piece.slug}`}
      aria-label={piece.title}
      data-card-key={card.key}
      draggable={false}
      className="absolute top-1/2 left-1/2 block overflow-hidden rounded-md bg-surface"
      style={{
        width: card.width,
        height: card.height,
        marginLeft: -card.width / 2,
        marginTop: -card.height / 2,
        opacity: card.opacity,
        filter:
          card.brightness === 1 ? undefined : `brightness(${card.brightness})`,
        zIndex: 1000 - card.depthRank,
        transform: cardTransform(card),
      }}
    >
      <Image
        src={piece.src}
        alt=""
        fill
        placeholder={piece.blurDataURL ? "blur" : "empty"}
        blurDataURL={piece.blurDataURL}
        sizes={`${Math.round(card.width)}px`}
        draggable={false}
        className="object-cover select-none"
      />
      {playing && piece.videoSrc ? <TileVideo src={piece.videoSrc} /> : null}
    </Link>
  );
}

/**
 * The perspective layer that holds every card, and targets the pointer against them.
 *
 * @param props.cards - The laid-out cards.
 * @param props.pieces - Playground pieces the cards show.
 * @param props.config - Queue config.
 * @param props.viewport - Viewport size in px.
 * @param props.controls - What input does to the Queue's motion.
 * @param props.paused - When true no video plays.
 * @returns The 3D stage with its cards.
 */
function QueueFan({
  cards,
  pieces,
  config,
  viewport,
  controls,
  paused,
}: {
  cards: QueueCard[];
  pieces: Piece[];
  config: QueueConfig;
  viewport: Viewport;
  controls: QueueControls;
  paused: boolean;
}) {
  useQueueTargeting(controls, cards, viewport);
  const playing = paused
    ? new Set<string>()
    : pickQueuePlaying(cards, (i) => Boolean(pieces[i].videoSrc));

  return (
    <div
      className="absolute inset-0"
      style={{
        perspective: `${stagePerspective(config, viewport.height)}px`,
        perspectiveOrigin: `${config.cameraX * 100}% ${config.cameraY * 100}%`,
        transformStyle: "preserve-3d",
      }}
    >
      {cards.map((card) => (
        <QueueItem
          key={card.key}
          card={card}
          piece={pieces[card.pieceIndex]}
          playing={playing.has(card.key)}
        />
      ))}
    </div>
  );
}

/**
 * The tuned config, adjusted for narrow screens and reduced motion.
 *
 * @returns The config to render with, and whether motion is reduced.
 */
function useResolvedConfig() {
  const tuned = useQueueConfig();
  const reduced = !useMotionAllowed();
  const mobile = !useDesktop();

  return { config: resolveConfig(tuned, { mobile, reduced }), reduced };
}

/**
 * The Landing's Queue: a diagonal fan of cards in perspective, each piece keeping its own shape (4:5 or 3:2) unless the config turns honourOrientation off.
 * Every card links to its Project. It drifts right to left by itself, and follows wheel, drag, touch and arrow keys. `?debug` opens a tuning panel.
 *
 * @param props.pieces - Playground pieces, in Sanity order.
 * @param props.heading - Text of the visually hidden h1.
 * @param props.paused - Stops all motion while true, as while the Index covers the Queue.
 * @returns The Queue.
 */
export function Queue({
  pieces,
  heading,
  paused = false,
}: {
  pieces: Piece[];
  heading: string;
  paused?: boolean;
}) {
  const viewport = useViewport();
  const { config, reduced } = useResolvedConfig();
  const { controls, ...reading } = useQueuePosition(config, reduced, paused);
  const root = useQueueRoot(controls, config, viewport.height);
  const cards = layoutPieces(pieces, config, reading, viewport, reduced);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-0 touch-none overflow-clip select-none"
    >
      <h1 className="sr-only">{heading}</h1>
      <QueueFan
        cards={cards}
        pieces={pieces}
        config={config}
        viewport={viewport}
        controls={controls}
        paused={paused}
      />
      <QueueCaptions pieces={pieces} reading={reading} />
    </div>
  );
}
