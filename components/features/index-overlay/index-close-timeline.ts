// Third-party libraries
import { gsap } from "gsap";

// Local modules
import {
  cardClip,
  collapsedHeight,
  panelClip,
  setNow,
  tweenTo,
  type IndexMotionTargets,
  type IndexTimelineOptions,
} from "./index-motion-targets";
import { indexMotionConfig, toSeconds } from "./motion-config";

/**
 * Adds the desktop exit: the Project list wipes back to the card's edge just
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
  const cardAt = toSeconds(exit.cardDelayMs);
  const landing = toSeconds(exit.cardDelayMs + exit.cardMs);
  const wipe = { clipPath: panelClip(0), duration: toSeconds(exit.panelMs) };
  const collapse = { clipPath: collapsed, duration: toSeconds(exit.cardMs) };
  const fadeOut = { opacity: 0, duration: toSeconds(exit.bodyMs) };

  tweenTo(timeline, panel, wipe, 0);
  tweenTo(timeline, card, collapse, cardAt);
  tweenTo(timeline, body, fadeOut, cardAt);
  tweenTo(timeline, queue, { scale: 1, opacity: 1, duration: landing }, 0);
  tweenTo(timeline, captions, { autoAlpha: 1, duration: landing }, 0);
}

/**
 * Adds the mobile exit: the card collapses as everything it unfolded and the
 * Project list fade out together.
 *
 * @param timeline - The closing timeline.
 * @param targets - The Index's elements.
 * @param collapsed - The card's clip-path once collapsed.
 */
function addMobileExit(
  timeline: gsap.core.Timeline,
  { card, body, panel }: IndexMotionTargets,
  collapsed: string,
) {
  const duration = toSeconds(indexMotionConfig.mobile.exitMs);

  tweenTo(timeline, card, { clipPath: collapsed, duration }, 0);
  tweenTo(timeline, [body, panel], { opacity: 0, duration }, 0);
}

/**
 * Builds and runs the closing, quicker than the opening and not its reverse:
 * on desktop the Project list leaves just before the card collapses; on
 * mobile it all goes together. Mid-opening, it carries on from where
 * everything is.
 *
 * @param targets - The Index's elements.
 * @param options - Desktop or mobile, whether it starts at rest, and the end callback.
 * @returns The running timeline.
 */
export function buildCloseTimeline(
  targets: IndexMotionTargets,
  { desktop, fromRest, onDone }: IndexTimelineOptions,
): gsap.core.Timeline {
  const { card, panel } = targets;

  // From rest, give the clip-paths a start to tween from
  if (fromRest) {
    setNow(card, { clipPath: cardClip(card, card.offsetHeight) });
    if (desktop) setNow(panel, { clipPath: panelClip(100) });
  }

  const timeline = gsap.timeline({
    defaults: { ease: indexMotionConfig.exit.ease },
    onComplete: onDone,
  });

  const collapsed = cardClip(card, collapsedHeight(targets));
  const addExit = desktop ? addDesktopExit : addMobileExit;
  addExit(timeline, targets, collapsed);

  return timeline;
}
