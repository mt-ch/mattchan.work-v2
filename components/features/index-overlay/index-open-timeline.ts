// Third-party libraries
import { gsap } from "gsap";

// Local modules
import {
  cardClip,
  collapsedHeight,
  panelClip,
  rowsOf,
  sectionsOf,
  setNow,
  tweenTo,
  type IndexMotionTargets,
  type IndexTimelineOptions,
} from "./index-motion-targets";
import { INDEX_EASE, indexMotionConfig, toSeconds } from "./motion-config";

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
  setNow(sectionsOf(body), { opacity: 0 });

  if (!desktop) return setNow(panel, { opacity: 0 });

  setNow(panel, { clipPath: panelClip(0) });
  setNow(rowsOf(panel), { opacity: 0, y: rowRisePx });
}

/**
 * The share of the reveal's duration at which its edge has travelled a
 * given share of the way down, found by bisecting the ease.
 *
 * @param distance - Share of the way from collapsed to full height, 0 to 1.
 * @returns Share of the reveal's duration, 0 to 1.
 */
function revealProgressAt(distance: number): number {
  let low = 0;
  let high = 1;

  for (let step = 0; step < 20; step += 1) {
    const mid = (low + high) / 2;
    if (INDEX_EASE(mid) < distance) low = mid;
    else high = mid;
  }

  return high;
}

/**
 * Fades each of the card body's sections in as the reveal's edge reaches
 * its top, so About comes in first and the New piece as the card unfolds
 * down to it. The body itself fades back in too, if a close had faded it.
 *
 * @param timeline - The opening timeline.
 * @param targets - The Index's elements.
 * @param revealMs - Ms the card's reveal takes.
 */
function addSectionFades(
  timeline: gsap.core.Timeline,
  targets: IndexMotionTargets,
  revealMs: number,
) {
  const { card, body } = targets;
  const fadeIn = {
    opacity: 1,
    duration: toSeconds(indexMotionConfig.enter.bodyMs),
  };
  const from = collapsedHeight(targets);
  const travel = Math.max(card.offsetHeight - from, 1);

  tweenTo(timeline, body, fadeIn, 0);

  for (const section of sectionsOf(body)) {
    const distance = gsap.utils.clamp(
      0,
      1,
      (section.offsetTop - from) / travel,
    );
    const at = toSeconds(revealMs) * revealProgressAt(distance);
    tweenTo(timeline, section, fadeIn, at);
  }
}

/**
 * Adds the desktop entrance beside the card: the Project list wipes in from
 * the card's edge partway through, its rows follow in a stagger, and the
 * Landing eases back.
 *
 * @param timeline - The opening timeline.
 * @param targets - The Index's elements.
 */
function addDesktopEnter(
  timeline: gsap.core.Timeline,
  { panel, queue, captions }: IndexMotionTargets,
) {
  const { enter, landing } = indexMotionConfig;
  const panelAt = toSeconds(enter.panelDelayMs);
  const wipe = { clipPath: panelClip(100), duration: toSeconds(enter.panelMs) };
  const rows = {
    opacity: 1,
    y: 0,
    duration: toSeconds(enter.rowMs),
    stagger: toSeconds(enter.rowStaggerMs),
  };
  const back = {
    scale: landing.queueScale,
    opacity: landing.queueOpacity,
    duration: toSeconds(enter.cardMs),
  };
  const captionsOut = { autoAlpha: 0, duration: toSeconds(enter.bodyMs) };

  tweenTo(timeline, panel, wipe, panelAt);
  tweenTo(
    timeline,
    rowsOf(panel),
    rows,
    panelAt + toSeconds(enter.rowsDelayMs),
  );
  tweenTo(timeline, queue, back, 0);
  tweenTo(timeline, captions, captionsOut, 0);
}

/**
 * Adds the mobile entrance: the Project list fades in below the card.
 *
 * @param timeline - The opening timeline.
 * @param targets - The Index's elements.
 */
function addMobileEnter(
  timeline: gsap.core.Timeline,
  { panel }: IndexMotionTargets,
) {
  const { mobile } = indexMotionConfig;
  const fadeIn = { opacity: 1, duration: toSeconds(mobile.panelMs) };

  tweenTo(timeline, panel, fadeIn, toSeconds(mobile.panelDelayMs));
}

/**
 * Builds and runs the opening: the card reveals downward from its collapsed
 * height while About and the New piece fade in. On desktop the Project list
 * wipes in beside it as the Landing eases back; on mobile it fades in below.
 * Mid-close, it carries on from where everything is.
 *
 * @param targets - The Index's elements.
 * @param options - Desktop or mobile, whether it starts at rest, and the end callback.
 * @returns The running timeline.
 */
export function buildOpenTimeline(
  targets: IndexMotionTargets,
  { desktop, fromRest, onDone }: IndexTimelineOptions,
): gsap.core.Timeline {
  const { card } = targets;
  const { enter, mobile } = indexMotionConfig;

  if (fromRest) hideForOpening(targets, desktop);

  const timeline = gsap.timeline({
    defaults: { ease: INDEX_EASE },
    onComplete: onDone,
  });

  // The card reveals to its full height; its new contents fade in as it passes
  const revealMs = desktop ? enter.cardMs : mobile.cardMs;
  const reveal = {
    clipPath: cardClip(card, card.offsetHeight),
    duration: toSeconds(revealMs),
  };
  tweenTo(timeline, card, reveal, 0);
  addSectionFades(timeline, targets, revealMs);

  const addEnter = desktop ? addDesktopEnter : addMobileEnter;
  addEnter(timeline, targets);

  return timeline;
}
