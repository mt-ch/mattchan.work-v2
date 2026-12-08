// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import type { IndexMotionTargets } from "./index-motion-targets";
import { buildOpenTimeline } from "./index-open-timeline";

/**
 * Gives an element the layout jsdom doesn't compute.
 *
 * @param el - The element.
 * @param box - Its top within the card and its height, in px.
 * @returns The element.
 */
function laidOut<T extends HTMLElement>(
  el: T,
  { top = 0, height = 0 }: { top?: number; height?: number },
) {
  Object.defineProperty(el, "offsetTop", { value: top });
  Object.defineProperty(el, "offsetHeight", { value: height });
  return el;
}

/**
 * Builds an expanded card 1000px tall: a 200px head, About right below it
 * and the New piece at its foot.
 *
 * @returns The Index's elements, with About and the New piece.
 */
function expandedCard() {
  const card = laidOut(document.createElement("section"), { height: 1000 });
  const head = laidOut(document.createElement("div"), { height: 200 });
  const body = laidOut(document.createElement("div"), { top: 200 });
  const about = laidOut(document.createElement("section"), { top: 200 });
  const newPiece = laidOut(document.createElement("section"), { top: 800 });
  body.append(about, newPiece);
  card.append(head, body);

  const targets: IndexMotionTargets = {
    card,
    head,
    body,
    panel: null,
    queue: null,
    captions: [],
  };
  return { targets, about, newPiece };
}

/**
 * Reads how opaque a section looks, with the card body's own fade.
 *
 * @param section - About or the New piece.
 * @returns Its effective opacity, 0 to 1.
 */
function shownOpacity(section: HTMLElement) {
  const own = Number(section.style.opacity || 1);
  const body = Number(section.parentElement?.style.opacity || 1);
  return own * body;
}

describe("buildOpenTimeline", () => {
  it.each([true, false])(
    "fades About in before the New piece, as the reveal reaches each (desktop: %s)",
    (desktop) => {
      const { targets, about, newPiece } = expandedCard();
      const timeline = buildOpenTimeline(targets, {
        desktop,
        fromRest: true,
        onDone: () => {},
      });
      timeline.pause();

      // Sample the opening: at some point About is in and the New piece isn't yet
      const samples = [];
      for (let t = 0; t <= timeline.duration(); t += 0.02) {
        timeline.seek(t);
        samples.push({
          about: shownOpacity(about),
          next: shownOpacity(newPiece),
        });
      }
      expect(samples.some((s) => s.about > 0.5 && s.next === 0)).toBe(true);
      expect(samples.every((s) => s.next <= s.about)).toBe(true);

      timeline.seek(timeline.duration());
      expect(shownOpacity(about)).toBe(1);
      expect(shownOpacity(newPiece)).toBe(1);
    },
  );
});
