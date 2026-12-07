// Third-party libraries
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

// Local modules
import {
  cardClip,
  collapsedHeight,
  panelClip,
  rowsOf,
  setNow,
  tweenTo,
  type IndexMotionTargets,
} from "./index-motion-targets";
import { indexMotionConfig } from "./motion-config";

gsap.registerPlugin(CustomEase);

/** The Index's ease, for GSAP. */
const INDEX_EASE = CustomEase.create(
  "indexEnter",
  indexMotionConfig.ease.join(","),
);

/** How a timeline should run. */
export type IndexTimelineOptions = {
  /** Whether to run the desktop choreography rather than the mobile one. */
  desktop: boolean;
  /** Whether the Index starts at rest, rather than mid-way through a motion. */
  fromRest: boolean;
  /** Called when the timeline reaches its end. */
  onDone: () => void;
};

/**
 * Seconds from config ms.
 *
 * @param ms - Milliseconds.
 * @returns Seconds.
 */
const s = (ms: number) => ms / 1000;

/**
 * Hides everything the opening brings in, so it starts from rest: the card
 * shows only its head, and the rest waits to fade or wipe in.
 *
 * @param targets - The Index's elements.
 * @param desktop - Whether the desktop choreography runs.
 */
function hideForOpening(targets: IndexMotionTargets, desktop: boolean) {
  const { card, body, panel } = targets;
  const { rowRisePx } = indexMotionConfig.enter;

  setNow(card, { clipPath: cardClip(card, collapsedHeight(targets)) });
  setNow(body, { opacity: 0 });
  if (!desktop) return setNow(panel, { opacity: 0 });

  setNow(panel, { clipPath: panelClip(0) });
  setNow(rowsOf(panel), { opacity: 0, y: rowRisePx });
}

/**
 * Adds the desktop entrance beside the card: the Work panel wipes in from the
 * card's edge partway through, its rows follow in a stagger, and the Landing
 * eases back.
 *
 * @param timeline - The opening timeline.
 * @param targets - The Index's elements.
 */
function addDesktopEnter(
  timeline: gsap.core.Timeline,
  { panel, queue, captions }: IndexMotionTargets,
) {
  const { enter, landing } = indexMotionConfig;
  const panelAt = s(enter.panelDelayMs);
  const wipe = { clipPath: panelClip(100), duration: s(enter.panelMs) };
  const rows = {
    opacity: 1,
    y: 0,
    duration: s(enter.rowMs),
    stagger: s(enter.rowStaggerMs),
  };
  const back = {
    scale: landing.queueScale,
    opacity: landing.queueOpacity,
    duration: s(enter.cardMs),
  };

  tweenTo(timeline, panel, wipe, panelAt);
  tweenTo(timeline, rowsOf(panel), rows, panelAt + s(enter.rowsDelayMs));
  tweenTo(timeline, queue, back, 0);
  tweenTo(timeline, captions, { autoAlpha: 0, duration: s(enter.bodyMs) }, 0);
}

/**
 * Builds and runs the opening: the card reveals downward from its collapsed
 * height while About and the New piece fade in. On desktop the Work panel
 * wipes in beside it as the Landing eases back; on mobile Work fades in
 * below. Mid-close, it carries on from where everything is.
 *
 * @param targets - The Index's elements.
 * @param options - Desktop or mobile, whether it starts at rest, and the end callback.
 * @returns The running timeline.
 */
export function buildOpenTimeline(
  targets: IndexMotionTargets,
  { desktop, fromRest, onDone }: IndexTimelineOptions,
): gsap.core.Timeline {
  const { card, body, panel } = targets;
  const { enter, mobile } = indexMotionConfig;
  if (fromRest) hideForOpening(targets, desktop);

  const timeline = gsap.timeline({
    defaults: { ease: INDEX_EASE },
    onComplete: onDone,
  });

  // The card reveals to its full height; its new contents fade in as it passes
  const reveal = {
    clipPath: cardClip(card, card.offsetHeight),
    duration: s(desktop ? enter.cardMs : mobile.cardMs),
  };
  tweenTo(timeline, card, reveal, 0);
  const fadeIn = { opacity: 1, duration: s(enter.bodyMs) };
  tweenTo(timeline, body, fadeIn, s(enter.bodyDelayMs));

  if (desktop) addDesktopEnter(timeline, targets);
  else {
    const workIn = { opacity: 1, duration: s(mobile.panelMs) };
    tweenTo(timeline, panel, workIn, s(mobile.panelDelayMs));
  }

  return timeline;
}

/**
 * Adds the desktop exit: the Work panel wipes back to the card's edge just
 * before the card collapses to its head, as the Landing comes back.
 *
 * @param timeline - The closing timeline.
 * @param targets - The Index's elements.
 * @param collapsed - The card's clip-path once collapsed.
 */
function addDesktopExit(
  timeline: gsap.core.Timeline,
  { card, body, panel, queue, captions }: IndexMotionTargets,
  collapsed: string,
) {
  const { exit } = indexMotionConfig;
  const cardAt = s(exit.cardDelayMs);
  const landing = s(exit.cardDelayMs + exit.cardMs);
  const wipe = { clipPath: panelClip(0), duration: s(exit.panelMs) };

  tweenTo(timeline, panel, wipe, 0);
  tweenTo(
    timeline,
    card,
    { clipPath: collapsed, duration: s(exit.cardMs) },
    cardAt,
  );
  tweenTo(timeline, body, { opacity: 0, duration: s(exit.bodyMs) }, cardAt);
  tweenTo(timeline, queue, { scale: 1, opacity: 1, duration: landing }, 0);
  tweenTo(timeline, captions, { autoAlpha: 1, duration: landing }, 0);
}

/**
 * Builds and runs the closing, quicker than the opening and not its reverse:
 * on desktop the Work panel leaves just before the card collapses; on mobile
 * it all goes together. Mid-opening, it carries on from where everything is.
 *
 * @param targets - The Index's elements.
 * @param options - Desktop or mobile, whether it starts at rest, and the end callback.
 * @returns The running timeline.
 */
export function buildCloseTimeline(
  targets: IndexMotionTargets,
  { desktop, fromRest, onDone }: IndexTimelineOptions,
): gsap.core.Timeline {
  const { card, body, panel } = targets;
  const { exit, mobile } = indexMotionConfig;

  // From rest, give the clip-paths a start to tween from
  if (fromRest) {
    setNow(card, { clipPath: cardClip(card, card.offsetHeight) });
    if (desktop) setNow(panel, { clipPath: panelClip(100) });
  }

  const timeline = gsap.timeline({
    defaults: { ease: exit.ease },
    onComplete: onDone,
  });
  const collapsed = cardClip(card, collapsedHeight(targets));
  if (desktop) {
    addDesktopExit(timeline, targets, collapsed);
    return timeline;
  }

  const duration = s(mobile.exitMs);
  tweenTo(timeline, card, { clipPath: collapsed, duration }, 0);
  tweenTo(timeline, [body, panel], { opacity: 0, duration }, 0);
  return timeline;
}
