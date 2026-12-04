// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { queueConfig } from "./config";
import { layoutQueue } from "./queue-layout";

const viewport = { width: 1280, height: 800 };
const base = { count: 20, config: queueConfig, position: 0, viewport };

describe("layoutQueue part hover", () => {
  const rest = layoutQueue(base);
  const target = rest[3].key;
  const hoveredIndex = Number(target);
  /**
   * Lays out the Queue with the gap centred on `at`.
   *
   * @param extra - Layout inputs to override.
   * @param amount - How far the effect has eased in.
   * @param at - Fractional card index the gap is centred on.
   * @returns The laid-out cards.
   */
  const hovered = (extra = {}, amount = 1, at = hoveredIndex) =>
    layoutQueue({
      ...base,
      hover: { at, atVelocity: 0, amount },
      ...extra,
    });
  /**
   * Finds a card in the resting layout.
   *
   * @param key - Card key.
   * @returns The resting card.
   */
  const before = (key: string) => rest.find((c) => c.key === key)!;
  /**
   * Distance of a card from the viewport centre.
   *
   * @param c - Card position.
   * @returns The distance in px.
   */
  const along = (c: { x: number; y: number }) => Math.hypot(c.x, c.y);

  it("gives the resting layout with no hovered card or amount 0", () => {
    expect(
      layoutQueue({ ...base, hover: { at: null, atVelocity: 0, amount: 1 } }),
    ).toEqual(rest);
    expect(hovered({}, 0)).toEqual(rest);
  });

  it("changes nothing for a centre that is not rendered", () => {
    expect(hovered({}, 1, 999)).toEqual(rest);
  });

  it("leaves the card at the position where it is", () => {
    const card = hovered().find((c) => c.key === target)!;

    expect(card).toEqual(before(target));
  });

  it("moves nearer neighbours more than farther ones by far share", () => {
    const cards = hovered();
    /**
     * How far a neighbour of the hovered card moved from rest.
     *
     * @param offset - Cards along the track from the hovered one.
     * @returns The distance in px.
     */
    const moved = (offset: number) => {
      const key = `${hoveredIndex + offset}`;
      const card = cards.find((c) => c.key === key)!;
      const start = before(key);

      return Math.hypot(card.x - start.x, card.y - start.y);
    };

    expect(moved(-1)).toBeGreaterThan(moved(1));
    expect(moved(1)).toBeCloseTo(moved(-1) * queueConfig.hoverFarShare);
    expect(moved(-1)).toBeGreaterThan(moved(-2));
    expect(moved(1)).toBeGreaterThan(moved(2));
    expect(moved(2)).toBeGreaterThan(0);

    // The card further along the track ends up further from the hovered one
    const next = cards.find((c) => c.key === `${hoveredIndex + 1}`)!;
    const prev = cards.find((c) => c.key === `${hoveredIndex - 1}`)!;
    expect(next.y).toBeLessThan(before(`${hoveredIndex + 1}`).y);
    expect(prev.y).toBeGreaterThan(before(`${hoveredIndex - 1}`).y);
  });

  it("just clears the hovered card at reveal 1", () => {
    const cards = hovered();
    const hoverCard = cards.find((c) => c.key === target)!;
    const nearer = cards.find((c) => c.key === `${hoveredIndex - 1}`)!;
    /**
     * How far two cards' on-screen boxes still overlap; 0 is just clear.
     *
     * @param a - One card.
     * @param b - The other card.
     * @returns The remaining overlap in px; negative means they have separated.
     */
    const leftover = (
      a: {
        x: number;
        y: number;
        width: number;
        height: number;
        rotateY: number;
      },
      b: typeof a,
    ) => {
      const width = (card: typeof a) =>
        card.width * Math.abs(Math.cos((card.rotateY * Math.PI) / 180));
      const overlapX = (width(a) + width(b)) / 2 - Math.abs(a.x - b.x);
      const overlapY = (a.height + b.height) / 2 - Math.abs(a.y - b.y);

      return Math.min(overlapX, overlapY);
    };

    expect(
      leftover(before(target), before(`${hoveredIndex - 1}`)),
    ).toBeGreaterThan(1);
    expect(leftover(hoverCard, nearer)).toBeCloseTo(0, 0);
  });

  it("leaves cards outside reach unchanged", () => {
    hovered().forEach((card) => {
      const delta = Math.abs(Number(card.key) - hoveredIndex);
      if (delta > queueConfig.hoverReach)
        expect(card).toEqual(before(card.key));
    });
  });

  it("honours the reach setting", () => {
    const wide = layoutQueue({
      ...base,
      config: { ...queueConfig, hoverReach: 3 },
      hover: { at: hoveredIndex, atVelocity: 0, amount: 1 },
    });
    const key = `${hoveredIndex + 3}`;

    expect(wide.find((c) => c.key === key)).not.toEqual(before(key));
    expect(hovered().find((c) => c.key === key)).toEqual(before(key));
  });

  it("eases with the amount", () => {
    const key = `${hoveredIndex + 1}`;
    const full = hovered({}, 1).find((c) => c.key === key)!;
    const half = hovered({}, 0.5).find((c) => c.key === key)!;

    expect(along(half) - along(before(key))).toBeCloseTo(
      (along(full) - along(before(key))) / 2,
      0,
    );
  });

  it("mirrors under direction -1", () => {
    const mirror = { ...queueConfig, direction: -1 };
    const flipped = layoutQueue({
      ...base,
      config: mirror,
      hover: { at: hoveredIndex, atVelocity: 0, amount: 1 },
    });
    const plain = hovered();
    /**
     * A hovered card on one side of the gap.
     *
     * @param cards - Laid-out cards.
     * @param offset - Cards along the track from the hovered one.
     * @returns The card.
     */
    const at = (cards: typeof plain, offset: number) =>
      cards.find((c) => c.key === `${hoveredIndex + offset}`)!;

    expect(at(flipped, 1).x).toBeCloseTo(-at(plain, 1).x);
    expect(at(flipped, 1).y).toBeCloseTo(at(plain, 1).y);
    expect(at(flipped, -1).x).toBeCloseTo(-at(plain, -1).x);
    expect(at(flipped, -1).y).toBeCloseTo(at(plain, -1).y);

    const moved = (cards: typeof plain, offset: number) => {
      const card = at(cards, offset);
      const start = layoutQueue({ ...base, config: mirror }).find(
        (c) => c.key === card.key,
      )!;

      return Math.hypot(card.x - start.x, card.y - start.y);
    };

    expect(moved(flipped, -1)).toBeGreaterThan(moved(flipped, 1));
    expect(moved(flipped, 1)).toBeCloseTo(
      moved(flipped, -1) * queueConfig.hoverFarShare,
    );
  });

  it("slides neighbours along the bent track, not off it", () => {
    // Equal sides and a one-step reveal put each neighbour where the next card rests
    const sample = layoutQueue({ ...base, bend: 1 }).find(
      (c) => c.key === "1",
    )!;
    const angle = (queueConfig.angle * Math.PI) / 180;
    const width =
      sample.width * Math.abs(Math.cos((sample.rotateY * Math.PI) / 180));
    const clear = Math.min(
      width / Math.abs(Math.cos(angle)),
      sample.height / Math.abs(Math.sin(angle)),
    );
    const gap = clear - sample.height * queueConfig.spacing;
    const config = {
      ...queueConfig,
      hoverReach: 1,
      hoverFarShare: 1,
      hoverReveal: (sample.height * queueConfig.spacing) / gap,
    };
    const input = { ...base, config, bend: 1 };
    const bent = layoutQueue(input);
    const focus = bent.find((c) => c.focus)!;
    const parted = layoutQueue({
      ...input,
      hover: { at: Number(focus.key), atVelocity: 0, amount: 1 },
    });

    for (const side of [1, -1]) {
      const moved = parted.find((c) => c.key === `${side}`)!;
      const slot = bent.find((c) => c.key === `${side * 2}`)!;

      expect(moved.x).toBeCloseTo(slot.x, 1);
      expect(moved.y).toBeCloseTo(slot.y, 1);
    }
  });

  it("only brightens the card nearest the position under reduced motion", () => {
    hovered({ reduced: true }).forEach((card) => {
      if (card.key === target) {
        expect(card.brightness).toBeGreaterThan(1);
        expect(card.x).toBe(before(target).x);
      } else {
        expect(card).toEqual(before(card.key));
      }
    });

    const nearerNext = hovered({ reduced: true }, 1, hoveredIndex + 0.6);
    const nextKey = `${hoveredIndex + 1}`;

    expect(
      nearerNext.find((c) => c.key === nextKey)?.brightness,
    ).toBeGreaterThan(1);
    expect(nearerNext.find((c) => c.key === target)).toEqual(before(target));
  });

  it("gives intermediate shifts at a fractional centre, with no jump", () => {
    const key = `${hoveredIndex + 1}`;
    /**
     * How far the nearer neighbour has moved from rest at a gap centre.
     *
     * @param at - Fractional card index the gap is centred on.
     * @returns The distance in px.
     */
    const moved = (at: number) => {
      const card = hovered({}, 1, at).find((c) => c.key === key)!;
      const start = before(key);

      return Math.hypot(card.x - start.x, card.y - start.y);
    };

    expect(moved(hoveredIndex + 0.5)).toBeGreaterThan(0);
    expect(moved(hoveredIndex + 0.5)).toBeLessThan(moved(hoveredIndex));

    const steps: number[] = [];
    let previous = moved(hoveredIndex);
    for (let i = 1; i <= 10; i++) {
      const next = moved(hoveredIndex + i / 10);
      steps.push(Math.abs(next - previous));
      previous = next;
    }

    expect(Math.max(...steps)).toBeLessThan(moved(hoveredIndex) / 2);
  });
});
