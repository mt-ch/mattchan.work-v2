// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { queueConfig, type QueueConfig } from "./config";
import { layoutQueue, type QueueCard } from "./queue-layout";

const viewport = { width: 1280, height: 800 };
const base = { count: 20, config: queueConfig, position: 0, viewport };
const radians = (queueConfig.angle * Math.PI) / 180;
const step = viewport.height * queueConfig.cardHeight * queueConfig.spacing;

/**
 * Lays out the Queue with a bend, in track order from the near end.
 *
 * @param bend - The bend, -1 to 1.
 * @param config - Config values to change.
 * @returns The cards; index renderBefore is the focus card.
 */
function track(bend: number, config: Partial<QueueConfig> = {}) {
  return layoutQueue({
    ...base,
    config: { ...queueConfig, ...config },
    bend,
  }).sort((a, b) => Number(a.key) - Number(b.key));
}

/**
 * How far a card sits from the straight diagonal.
 *
 * @param card - A laid-out card.
 * @returns The signed distance in px; positive is up and to the left.
 */
function offTrack(card: QueueCard): number {
  return -(card.x * Math.sin(radians) + card.y * Math.cos(radians));
}

/**
 * On-screen heading from one card to the next.
 *
 * @param a - The nearer card.
 * @param b - The farther card.
 * @returns The heading in degrees above horizontal.
 */
function heading(a: QueueCard, b: QueueCard): number {
  return (Math.atan2(a.y - b.y, b.x - a.x) * 180) / Math.PI;
}

const focus = queueConfig.renderBefore;

describe("layoutQueue bend", () => {
  it("keeps today's straight diagonal at a bend of 0", () => {
    const input = { ...base, position: 3.4 };

    expect(layoutQueue({ ...input, bend: 0 })).toEqual(layoutQueue(input));
    track(0).forEach((card, i) => {
      expect(card.x).toBeCloseTo((i - focus) * step * Math.cos(radians), 10);
      expect(card.y).toBeCloseTo(-(i - focus) * step * Math.sin(radians), 10);
    });
  });

  it("turns both arms toward the same side", () => {
    const cards = track(1);

    cards.forEach((card, i) => {
      if (i !== focus) expect(offTrack(card)).toBeGreaterThan(0);
    });
  });

  it("keeps both arms near-straight away from the elbow", () => {
    const cards = track(1);

    for (const i of [focus + 5, 1]) {
      expect(heading(cards[i], cards[i + 1])).toBeCloseTo(
        heading(cards[i - 1], cards[i]),
        0,
      );
    }
  });

  it("mirrors a positive bend with a negative one", () => {
    const up = track(0.7);
    const down = track(-0.7);

    up.forEach((card, i) => {
      expect(offTrack(down[i])).toBeCloseTo(-offTrack(card));
    });
  });

  it("never moves the focus card", () => {
    for (const bend of [-1, 0.5, 1]) {
      expect(track(bend)[focus].x).toBeCloseTo(0);
      expect(track(bend)[focus].y).toBeCloseTo(0);
    }
  });

  it("keeps cards evenly spaced along the bent track at full bend", () => {
    const cards = track(1, { pathBend: 45 });

    cards.slice(1).forEach((card, i) => {
      const chord = Math.hypot(card.x - cards[i].x, card.y - cards[i].y);

      expect(chord / step).toBeGreaterThan(0.99);
      expect(chord / step).toBeLessThanOrEqual(1.0001);
    });
  });

  it("turns the far arm by pathBend × bend, at any elbow width", () => {
    const end = focus + queueConfig.renderAfter;

    for (const bendWidth of [0.1, 0.3]) {
      const cards = track(0.5, { bendWidth });

      expect(heading(cards[end - 1], cards[end])).toBeCloseTo(
        queueConfig.angle + queueConfig.pathBend * 0.5,
        1,
      );
    }
    // A wide elbow is still turning at the end, so the last chord lags slightly
    const wide = track(1, { bendWidth: 1 });
    const turned = heading(wide[end - 1], wide[end]) - queueConfig.angle;
    expect(turned).toBeGreaterThan(queueConfig.pathBend * 0.9);
    expect(turned).toBeLessThanOrEqual(queueConfig.pathBend);
  });

  it("spreads the turn over more of the track with a wider elbow", () => {
    /**
     * How much of the far end's deviation the card next to the focus already has.
     *
     * @param bendWidth - Width of the elbow.
     * @returns The ratio.
     */
    const share = (bendWidth: number) => {
      const cards = track(1, { bendWidth });

      return offTrack(cards[focus + 1]) / offTrack(cards.at(-1)!);
    };

    expect(share(0.1)).toBeGreaterThan(share(0.8));
  });

  it("mirrors the bent track when the direction is -1", () => {
    const normal = track(1);
    const mirrored = track(1, { direction: -1 });

    mirrored.forEach((card, i) => {
      expect(card.x).toBeCloseTo(-normal[i].x);
      expect(card.y).toBeCloseTo(normal[i].y);
    });
  });
});
