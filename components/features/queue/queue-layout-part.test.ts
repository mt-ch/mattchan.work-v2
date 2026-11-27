// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { queueConfig } from "./config";
import { layoutQueue } from "./queue-layout";

const viewport = { width: 1280, height: 800 };
const config = { ...queueConfig, hoverEffect: "part" as const };
const base = { count: 20, config, position: 0, viewport };

describe("layoutQueue part hover", () => {
  const rest = layoutQueue(base);
  const target = rest[3].key;
  const hoveredIndex = Number(target);
  const hovered = (extra = {}, amount = 1) =>
    layoutQueue({
      ...base,
      hover: { key: target, amount, elapsed: 0 },
      ...extra,
    });
  const before = (key: string) => rest.find((c) => c.key === key)!;
  const along = (c: { x: number; y: number }) => Math.hypot(c.x, c.y);

  it("leaves the hovered card where it is", () => {
    const card = hovered().find((c) => c.key === target)!;

    expect(card).toEqual(before(target));
  });

  it("moves neighbours away along the track, less with distance", () => {
    const cards = hovered();
    const moved = (offset: number) => {
      const key = `${hoveredIndex + offset}`;
      const card = cards.find((c) => c.key === key)!;
      const start = before(key);

      return Math.hypot(card.x - start.x, card.y - start.y);
    };

    expect(moved(1)).toBeGreaterThan(moved(2));
    expect(moved(2)).toBeGreaterThan(0);
    expect(moved(-1)).toBeCloseTo(moved(1));

    // The card further along the track ends up further from the hovered one
    const next = cards.find((c) => c.key === `${hoveredIndex + 1}`)!;
    const prev = cards.find((c) => c.key === `${hoveredIndex - 1}`)!;
    expect(next.y).toBeLessThan(before(`${hoveredIndex + 1}`).y);
    expect(prev.y).toBeGreaterThan(before(`${hoveredIndex - 1}`).y);
  });

  it("leaves cards outside reach unchanged", () => {
    hovered().forEach((card) => {
      const delta = Math.abs(Number(card.key) - hoveredIndex);
      if (delta > config.hoverReach) expect(card).toEqual(before(card.key));
    });
  });

  it("honours the reach setting", () => {
    const wide = layoutQueue({
      ...base,
      config: { ...config, hoverReach: 3 },
      hover: { key: target, amount: 1, elapsed: 0 },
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
    const mirror = { ...config, direction: -1 };
    const key = `${hoveredIndex + 1}`;
    const plain = hovered().find((c) => c.key === key)!;
    const flipped = layoutQueue({
      ...base,
      config: mirror,
      hover: { key: target, amount: 1, elapsed: 0 },
    }).find((c) => c.key === key)!;

    expect(flipped.x).toBeCloseTo(-plain.x);
    expect(flipped.y).toBeCloseTo(plain.y);
  });

  it("only brightens the hovered card under reduced motion", () => {
    hovered({ reduced: true }).forEach((card) => {
      if (card.key === target) {
        expect(card.brightness).toBeGreaterThan(1);
        expect(card.x).toBe(before(target).x);
      } else {
        expect(card).toEqual(before(card.key));
      }
    });
  });
});
