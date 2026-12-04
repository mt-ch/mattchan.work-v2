// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { queueConfig, type QueueConfig } from "./config";
import { layoutQueue, type QueueCard } from "./queue-layout";
import type { Point } from "./queue-stage";
import { targetCard } from "./queue-target";

const viewport = { width: 1280, height: 800 };

// With no depth every card is drawn exactly at its layout position
const flat = { ...queueConfig, depthStep: 0 };
const mirrored = { ...flat, direction: -1 };

/**
 * Lays out twenty pieces at position 0 with a bend.
 *
 * @param bend - The bend, -1 to 1.
 * @param config - Queue config.
 * @returns The laid-out cards.
 */
function lay(bend: number, config: QueueConfig = flat): QueueCard[] {
  return layoutQueue({ count: 20, config, position: 0, viewport, bend });
}

/**
 * Where a card of a flat layout is drawn on screen.
 *
 * @param cards - Laid-out cards.
 * @param key - Card key.
 * @returns The card's centre in viewport px.
 */
function centre(cards: QueueCard[], key: string): Point {
  const card = cards.find((c) => c.key === key)!;

  return { x: viewport.width / 2 + card.x, y: viewport.height / 2 + card.y };
}

/**
 * A point along the chord between two neighbouring cards, optionally off to one side.
 *
 * @param cards - Laid-out cards of a flat layout.
 * @param from - Index of the starting card; the chord ends at the next one.
 * @param share - How far along, 0 to 1.
 * @param off - Distance at right angles to the chord, in px.
 * @returns The point in viewport px.
 */
function onTrack(
  cards: QueueCard[],
  from: number,
  share: number,
  off = 0,
): Point {
  const a = centre(cards, `${from}`);
  const b = centre(cards, `${from + 1}`);
  const length = Math.hypot(b.x - a.x, b.y - a.y);

  return {
    x: a.x + (b.x - a.x) * share - ((b.y - a.y) / length) * off,
    y: a.y + (b.y - a.y) * share + ((b.x - a.x) / length) * off,
  };
}

/**
 * Targets a card with the pointer at a point.
 *
 * @param cards - Laid-out cards.
 * @param pointer - Pointer in viewport px.
 * @param current - Key of the card targeted last.
 * @param config - Queue config the cards were laid out with.
 * @returns The targeted key, or null.
 */
function target(
  cards: QueueCard[],
  pointer: Point,
  current: string | null = null,
  config: QueueConfig = flat,
) {
  return targetCard({ cards, config, viewport, pointer, current });
}

describe("targetCard on a bent track", () => {
  const bent = lay(1);
  const straight = lay(0);

  it("picks the card whose bent centre the pointer is on, both arms", () => {
    for (const key of ["-6", "-3", "0", "1", "4", "7"]) {
      expect(target(bent, centre(bent, key))).toBe(key);
    }
  });

  it("picks far-arm cards under the stage's perspective and depth", () => {
    // With depth, only the drawn position finds the card, so project it by hand
    const cards = lay(1, queueConfig);
    const perspective =
      queueConfig.perspective * viewport.height * queueConfig.cardHeight;

    for (const key of ["4", "7"]) {
      const card = cards.find((c) => c.key === key)!;
      const shrink = perspective / (perspective - card.z);
      const drawn = {
        x: viewport.width / 2 + card.x * shrink,
        y: viewport.height / 2 + card.y * shrink,
      };

      expect(target(cards, drawn, null, queueConfig)).toBe(key);
    }
  });

  it("no longer picks a far card where the straight track had it", () => {
    expect(target(bent, centre(straight, "7"))).toBeNull();
  });

  it("measures the band from the bent track", () => {
    // Cards 5 and 6 are about 250px tall, so the band is about 163px
    for (const side of [1, -1]) {
      expect(target(bent, onTrack(bent, 5, 0.3, side * 155))).toBe("5");
      expect(target(bent, onTrack(bent, 5, 0.3, side * 172))).toBeNull();
    }
  });

  it("measures the dead zone along the bent track", () => {
    for (const from of [0, 5]) {
      const [near, far] = [`${from}`, `${from + 1}`];

      expect(target(bent, onTrack(bent, from, 0.65), near)).toBe(near);
      expect(target(bent, onTrack(bent, from, 0.75), near)).toBe(far);
      expect(target(bent, onTrack(bent, from, 0.35), far)).toBe(far);
      expect(target(bent, onTrack(bent, from, 0.25), far)).toBe(near);
    }
  });

  it.each([
    ["a positive bend", 1, flat],
    ["a negative bend", -1, flat],
    ["direction -1", 1, mirrored],
    ["a negative bend with direction -1", -1, mirrored],
  ])(
    "targets each card in turn, once each, on a slow sweep with %s",
    (_name, bend, config) => {
      const cards = lay(bend, config);
      const seen: (string | null)[] = [];
      let current: string | null = null;

      for (let i = -600; i < 700; i++) {
        const from = Math.floor(i / 100);
        const pointer = onTrack(cards, from, i / 100 - from);
        current = target(cards, pointer, current, config);
        if (seen.at(-1) !== current) seen.push(current);
      }

      expect(seen).toEqual(Array.from({ length: 14 }, (_, i) => `${i - 6}`));
    },
  );

  it("mirrors a negative bend across the straight diagonal", () => {
    const down = lay(-1);
    const angle = (flat.angle * Math.PI) / 180;
    /**
     * Reflects a point across the straight diagonal through the viewport centre.
     *
     * @param point - A point in viewport px.
     * @returns The reflected point.
     */
    const reflect = (point: Point) => {
      const x = point.x - viewport.width / 2;
      const y = point.y - viewport.height / 2;
      const [cos, sin] = [Math.cos(2 * angle), Math.sin(2 * angle)];

      return {
        x: viewport.width / 2 + x * cos - y * sin,
        y: viewport.height / 2 - x * sin - y * cos,
      };
    };

    for (const key of ["-6", "-3", "4", "7"]) {
      expect(target(down, reflect(centre(bent, key)))).toBe(key);
    }
    expect(target(down, centre(bent, "7"))).toBeNull();
  });

  it("mirrors the bent track with direction -1", () => {
    const flipped = lay(1, mirrored);

    for (const key of ["-6", "-3", "4", "7"]) {
      const { x, y } = centre(bent, key);
      const point = { x: viewport.width - x, y };

      expect(target(flipped, point, null, mirrored)).toBe(key);
    }
  });
});
