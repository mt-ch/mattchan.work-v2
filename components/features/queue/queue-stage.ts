// Local modules
import type { QueueConfig } from "./config";

/** A position in viewport px. */
export type Point = { x: number; y: number };

/** Viewport size in px. */
export type Viewport = { width: number; height: number };

/**
 * The camera's distance from the stage. Drawing the cards and targeting them
 * must agree on it.
 *
 * @param config - Queue config; uses the perspective and card height.
 * @param viewportHeight - Viewport height in px.
 * @returns The CSS perspective distance in px.
 */
export function stagePerspective(
  config: QueueConfig,
  viewportHeight: number,
): number {
  return config.perspective * viewportHeight * config.cardHeight;
}
