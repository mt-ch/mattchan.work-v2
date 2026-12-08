// Third-party libraries
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

/**
 * Tunable timings and easing for the Index's motion, kept in one place so
 * they can be tuned together by eye. Times are all in ms.
 */
export const indexMotionConfig = {
  /** The Index's shared ease, as cubic-bezier control points. */
  ease: [0.76, 0, 0.24, 1],
  /** The Project list's rows. */
  rows: {
    /** Ms a row takes to grow open or shrink closed. */
    durationMs: 600,
    /** Px an opening row's Reel rises as it fades in. */
    reelRisePx: 8,
    /** Ms the pointer must stay on a row before it opens. */
    hoverIntentMs: 100,
    /** Ms a row's hover and focus colour takes to change. */
    hoverColourMs: 200,
  },
  /** Opening the Index on desktop, on the shared ease. */
  enter: {
    /** Ms the Identity card takes to reveal down to its full height. */
    cardMs: 800,
    /** Ms into the reveal that About and the New piece start fading in. */
    bodyDelayMs: 200,
    /** Ms About and the New piece take to fade in. */
    bodyMs: 500,
    /** Ms into the reveal that the Project list starts wiping in. */
    panelDelayMs: 450,
    /** Ms the Project list takes to wipe in from the card's edge. */
    panelMs: 700,
    /** Ms into the wipe that the first Project list row starts arriving. */
    rowsDelayMs: 200,
    /** Ms each Project list row takes to arrive. */
    rowMs: 500,
    /** Ms between one row starting to arrive and the next. */
    rowStaggerMs: 50,
    /** Px each row rises as it fades in. */
    rowRisePx: 12,
  },
  /** Closing the Index on desktop: quicker, and not the opening reversed. */
  exit: {
    /** GSAP ease for every part of the exit. */
    ease: "power3.in",
    /** Ms the Project list takes to wipe back to the card's edge. */
    panelMs: 350,
    /** Ms after the panel starts leaving that the card starts collapsing. */
    cardDelayMs: 100,
    /** Ms the card takes to collapse; with its delay, the whole exit. */
    cardMs: 450,
    /** Ms About and the New piece take to fade out. */
    bodyMs: 250,
  },
  /** The Landing easing back behind the Index while it is shown. */
  landing: {
    /** Scale the Queue eases back to. */
    queueScale: 0.97,
    /** Opacity the Queue dims to. */
    queueOpacity: 0.5,
  },
  /** The collapsed Identity card peeking open on hover. */
  peek: {
    /** Px the card grows downward. */
    px: 6,
    /** Ms the peek takes. */
    durationMs: 400,
  },
  /** The simpler motion below `lg`: the card reveals, then Work fades in. */
  mobile: {
    /** Ms the card takes to reveal down to fill the screen. */
    cardMs: 600,
    /** Ms into the reveal that Work starts fading in. */
    panelDelayMs: 300,
    /** Ms Work takes to fade in. */
    panelMs: 400,
    /** Ms the whole close takes. */
    exitMs: 400,
  },
} as const;

/** The Index's shared ease, for GSAP. */
export const INDEX_EASE = CustomEase.create(
  "indexEase",
  indexMotionConfig.ease.join(","),
);

/** The Index's shared ease, for CSS transitions. */
export const INDEX_EASE_CSS = `cubic-bezier(${indexMotionConfig.ease.join(",")})`;

/**
 * Converts a config time to the seconds GSAP takes.
 *
 * @param ms - Milliseconds, as the config gives them.
 * @returns The same time in seconds.
 */
export function toSeconds(ms: number): number {
  return ms / 1000;
}
