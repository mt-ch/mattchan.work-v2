// Third-party libraries
import { gsap } from "gsap";

// Local modules
import { indexMotionConfig } from "./motion-config";

/** The elements the Index's motion moves. */
export type IndexMotionTargets = {
  /** The Identity card, laid out at its final size while it moves. */
  card: HTMLElement;
  /** The card's collapsed contents: name, headline, availability and email. */
  head: HTMLElement;
  /** About and the New piece, unfolding below the head; null while closed. */
  body: HTMLElement | null;
  /** The Work panel; null while closed. */
  panel: HTMLElement | null;
  /** The Landing behind: the Queue, which dims and eases back. */
  queue: HTMLElement | null;
  /** The Landing's socials and the Queue's middle caption, which fade out. */
  captions: Element[];
};

/**
 * A clip-path showing the card down to `visible` px of its height.
 *
 * @param card - The Identity card.
 * @param visible - Px of the card to show from its top.
 * @returns The clip-path value.
 */
export function cardClip(card: HTMLElement, visible: number): string {
  const hidden = Math.max(card.offsetHeight - visible, 0);
  const radius = getComputedStyle(card).borderTopLeftRadius;

  return `inset(0px 0px ${hidden}px 0px round ${radius})`;
}

/**
 * The px of the card visible while collapsed: its head, plus the hover peek
 * when the pointer is on it.
 *
 * @param targets - The Index's elements.
 * @returns The collapsed height in px.
 */
export function collapsedHeight({ card, head }: IndexMotionTargets): number {
  const peeked = card.matches(":hover") ? indexMotionConfig.peek.px : 0;

  return head.offsetHeight + peeked;
}

/**
 * A clip-path showing the panel from its left edge, by the card, across
 * `shown` percent of its width.
 *
 * @param shown - Percent of the panel's width to show.
 * @returns The clip-path value.
 */
export function panelClip(shown: number): string {
  return `inset(0% ${100 - shown}% 0% 0%)`;
}

/**
 * The Project list's rows inside the Work panel.
 *
 * @param panel - The Work panel, or null while closed.
 * @returns The rows, in order.
 */
export function rowsOf(panel: HTMLElement | null): HTMLElement[] {
  return panel ? Array.from(panel.querySelectorAll("ul > li")) : [];
}

/** Something a tween may move: one element, several, or none mounted. */
type Target = Element | null | (Element | null)[];

/**
 * Lists the mounted elements of a target.
 *
 * @param target - One element, several, or none.
 * @returns The elements that exist.
 */
function mounted(target: Target): Element[] {
  return [target].flat().filter((el) => el !== null);
}

/**
 * Adds a tween to the timeline, skipping targets that aren't mounted.
 *
 * @param timeline - The timeline to add to.
 * @param target - The element or elements to move.
 * @param vars - Where they move to, and how.
 * @param at - Seconds into the timeline the tween starts.
 */
export function tweenTo(
  timeline: gsap.core.Timeline,
  target: Target,
  vars: gsap.TweenVars,
  at: number,
) {
  const elements = mounted(target);
  if (elements.length > 0) timeline.to(elements, vars, at);
}

/**
 * Sets styles at once, skipping targets that aren't mounted.
 *
 * @param target - The element or elements to style.
 * @param vars - The styles, or `clearProps` to drop.
 */
export function setNow(target: Target, vars: gsap.TweenVars) {
  const elements = mounted(target);
  if (elements.length > 0) gsap.set(elements, vars);
}

/**
 * Drops every inline style the Index's motion left, once it is at rest.
 *
 * @param targets - The Index's elements.
 */
export function clearIndexMotion(targets: IndexMotionTargets) {
  const { card, body, panel, queue, captions } = targets;

  setNow(card, { clearProps: "clipPath" });
  setNow(body, { clearProps: "opacity" });
  setNow(panel, { clearProps: "clipPath,opacity" });
  setNow(rowsOf(panel), { clearProps: "opacity,transform" });
  setNow(queue, { clearProps: "opacity,transform" });
  setNow(captions, { clearProps: "opacity,visibility" });
}
