// Local modules
import type { DepthCurve } from "./depth-curve";

/** Every tunable value of the Queue. The code defaults are the source of truth. */
export type QueueConfig = {
  /** Cards rendered nearer than the focus card. */
  renderBefore: number;
  /** Cards rendered farther than the focus card. */
  renderAfter: number;
  /** Card height as a share of the viewport height. */
  cardHeight: number;
  /** Distance between neighbouring cards along the track, in card heights. */
  spacing: number;
  /** Angle of the track from horizontal, in degrees. */
  angle: number;
  /** Camera perspective distance, in card heights. */
  perspective: number;
  /** Y rotation of every card, in degrees. */
  rotateY: number;
  /** Depth per card step, in card heights; farther cards sit further back. */
  depthStep: number;
  /** How depth grows with distance from the focus card: linear, ease (flattens far away) or arc (a bowl). */
  depthCurve: DepthCurve;
  /** Scale lost per card step away from the focus card. */
  scaleFalloff: number;
  /** Smallest scale a card shrinks to. */
  minScale: number;
  /** Opacity lost per card step away from the focus card. */
  fadeFalloff: number;
  /** Extra rotateY per card step away from the focus card, in degrees. */
  rotateFalloff: number;
  /** Which way the fan runs: 1 is far at the top-right, -1 mirrors it to the top-left. */
  direction: number;
  /** When true a card keeps its piece's shape (4:5 or 3:2); when false every card is 4:5. */
  honourOrientation: boolean;
  /** Camera perspective distance on narrow screens, in card heights. */
  mobilePerspective: number;
  /** Card height on narrow screens, as a share of the viewport height. */
  mobileCardHeight: number;
  /** Static Y rotation of every card under reduced motion, in degrees. */
  reducedTilt: number;
  /** Static slope of every card's top and bottom edges, in degrees; positive tips the right side down. */
  skewY: number;
  /** Camera position across the screen, as a share of the viewport width (0 left, 1 right). */
  cameraX: number;
  /** Camera position down the screen, as a share of the viewport height (0 top, 1 bottom). */
  cameraY: number;
  /** Auto-scroll speed in cards per second. */
  driftSpeed: number;
  /** Auto-scroll direction: 1 moves cards from far to near (right to left), -1 reverses it. */
  driftDirection: number;
  /** How fast momentum dies away, per second; higher stops sooner. */
  friction: number;
  /** Skew of every card along the track at full speed, in degrees; 0 is off. */
  velocitySkew: number;
  /** Extra rotateY of every card at full speed, in degrees; 0 is off. */
  velocityRotate: number;
  /** Extra spacing between cards at full speed, as a share of the spacing; 0 is off. */
  velocitySpread: number;
  /** Seconds the drift stays paused after the last input or hover before it resumes. */
  resumeDelay: number;
  /** How fast the drift eases back in once resumed, per second; higher is quicker. */
  resumeRate: number;
  /** Total turn of the track's far arm at full bend, in degrees; 0 keeps it straight. */
  pathBend: number;
  /** Scroll speed added on top of the drift that gives about three quarters of the bend, in cards per second. */
  bendFullSpeed: number;
  /** Seconds the bend takes to build. */
  bendEase: number;
  /** Seconds the bend takes to release. */
  bendRelease: number;
  /** How far the bend springs past its target as it moves, 0 (none) to 0.9. */
  bendOvershoot: number;
  /** Width of the elbow, as a share of the half-window; small is a sharp kink. */
  bendWidth: number;
  /** How far the hover effect (Part) goes, 0 (none) to 1 (full). */
  hoverStrength: number;
  /** How fast the hover effect eases in and out, per second; higher is quicker. */
  hoverRate: number;
  /** How many cards either side of the hovered one Part reaches; the effect weakens with distance. */
  hoverReach: number;
  /** Share of the gap that just clears the hovered card's overlap; 1 just clears. */
  hoverReveal: number;
  /** How far the farther side parts, as a share of the nearer side. */
  hoverFarShare: number;
  /** Spring stiffness of the sliding gap. */
  hoverStiffness: number;
  /** Spring damping of the sliding gap; below `2 * sqrt(stiffness)` it overshoots. */
  hoverDamping: number;
  /** How far from the track the pointer still hovers, as a share of the card's height on screen. */
  hoverBand: number;
  /** How far past halfway to the next card the pointer goes before hover moves on, in cards. */
  hoverDeadZone: number;
};

export const queueConfig: QueueConfig = {
  renderBefore: 6,
  renderAfter: 7,
  cardHeight: 0.34,
  spacing: 0.52,
  angle: 37,
  perspective: 6,
  rotateY: -20,
  depthStep: 0.12,
  depthCurve: "linear",
  scaleFalloff: 0.015,
  minScale: 0.6,
  fadeFalloff: 0.01,
  rotateFalloff: 0,
  direction: 1,
  honourOrientation: true,
  mobilePerspective: 4,
  mobileCardHeight: 0.26,
  reducedTilt: -6,
  skewY: 13,
  cameraX: 0.5,
  cameraY: 0.5,
  driftSpeed: 0.25,
  driftDirection: 1,
  friction: 3,
  velocitySkew: 6,
  velocityRotate: 8,
  velocitySpread: 0.15,
  resumeDelay: 1.2,
  resumeRate: 2,
  pathBend: 16,
  bendFullSpeed: 10,
  bendEase: 2,
  bendRelease: 0.21,
  bendOvershoot: 0.68,
  bendWidth: 0.3,
  hoverStrength: 1,
  hoverRate: 8,
  hoverReach: 2,
  hoverReveal: 1,
  hoverFarShare: 0.5,
  hoverStiffness: 120,
  hoverDamping: 18,
  hoverBand: 0.65,
  hoverDeadZone: 0.2,
};
