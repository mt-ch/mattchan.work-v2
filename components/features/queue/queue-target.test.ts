// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { queueConfig, type QueueConfig } from "./config";
import { layoutQueue, type QueueCard } from "./queue-layout";
import { targetCard } from "./queue-target";

const viewport = { width: 1280, height: 800 };

// With no depth every card is drawn exactly at its layout position
const flat = { ...queueConfig, depthStep: 0 };

/**
 * Lays out twenty pieces at rest.
 *
 * @param config - Queue config.
 * @param hoveredKey - Key of a card to fully part around, when given.
 * @returns The laid-out cards.
 */
function lay(config: QueueConfig, hoveredKey?: string): QueueCard[] {
  const hover = hoveredKey
    ? { at: Number(hoveredKey), atVelocity: 0, amount: 1 }
    : undefined;

  return layoutQueue({ count: 20, config, position: 0, viewport, hover });
}

/**
 * Where a card of a flat layout is drawn on screen.
 *
 * @param cards - Laid-out cards.
 * @param key - Card key.
 * @returns The card's centre in viewport px.
 */
function centre(cards: QueueCard[], key: string) {
  const card = cards.find((c) => c.key === key)!;

  return { x: viewport.width / 2 + card.x, y: viewport.height / 2 + card.y };
}

/**
 * A point part of the way from one card's centre to another's.
 *
 * @param cards - Laid-out cards of a flat layout.
 * @param from - Key of the starting card.
 * @param to - Key of the ending card.
 * @param share - How far along, 0 to 1.
 * @returns The point in viewport px.
 */
function between(cards: QueueCard[], from: string, to: string, share: number) {
  const a = centre(cards, from);
  const b = centre(cards, to);

  return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share };
}

/**
 * Targets a card with the pointer at a point.
 *
 * @param pointer - Pointer in viewport px.
 * @param extra - Inputs to override.
 * @returns The targeted key, or null.
 */
function target(
  pointer: { x: number; y: number } | null,
  extra: Partial<Parameters<typeof targetCard>[0]> = {},
) {
  return targetCard({
    cards: lay(flat),
    config: flat,
    viewport,
    pointer,
    current: null,
    ...extra,
  });
}

describe("targetCard", () => {
  const cards = lay(flat);

  it("picks the card whose centre the pointer is on, near and far", () => {
    for (const key of ["-6", "-1", "0", "1", "4", "7"]) {
      expect(target(centre(cards, key))).toBe(key);
    }
  });

  it("picks none without a pointer or outside the band", () => {
    const on = centre(cards, "0");

    expect(target(null)).toBeNull();
    expect(target({ x: on.x + 400, y: on.y + 300 })).toBeNull();
    expect(target({ x: 0, y: 0 })).toBeNull();
  });

  it("sizes the band from the card's height on screen", () => {
    // The focus card is 272px tall; step off the 37° track at right angles
    const on = centre(cards, "0");
    /**
     * A point off the track beside the focus card.
     *
     * @param distance - Distance from the track in px.
     * @returns The point in viewport px.
     */
    const off = (distance: number) => ({
      x: on.x + distance * Math.sin((37 * Math.PI) / 180),
      y: on.y + distance * Math.cos((37 * Math.PI) / 180),
    });

    expect(target(off(170))).toBe("0");
    expect(target(off(185))).toBeNull();
  });

  it("keeps the current card until clearly past halfway", () => {
    const held = { current: "1" };

    expect(target(between(cards, "1", "2", 0.65), held)).toBe("1");
    expect(target(between(cards, "1", "2", 0.75), held)).toBe("2");
    expect(target(between(cards, "1", "0", 0.65), held)).toBe("1");
    expect(target(between(cards, "1", "0", 0.75), held)).toBe("0");
    expect(target(between(cards, "1", "2", 0.65))).toBe("2");
  });

  it("drops the current card once the pointer leaves the band", () => {
    expect(target({ x: 0, y: 0 }, { current: "1" })).toBeNull();
  });

  it("targets each card in turn, once each, on a slow sweep to the far end", () => {
    const seen: (string | null)[] = [];
    let current: string | null = null;

    for (let i = 0; i <= 700; i++) {
      const from = Math.min(Math.floor(i / 100), 6);
      const pointer = between(cards, `${from}`, `${from + 1}`, i / 100 - from);
      current = target(pointer, { current });
      if (seen.at(-1) !== current) seen.push(current);
    }

    expect(seen).toEqual(["0", "1", "2", "3", "4", "5", "6", "7"]);
  });

  it("ignores Part offsets", () => {
    const parted = lay(flat, "2");

    for (const key of ["1", "2", "3", "4"]) {
      expect(target(centre(cards, key), { cards: parted })).toBe(key);
    }
  });

  it("mirrors with direction -1", () => {
    const config = { ...flat, direction: -1 };
    const mirrored = lay(config);
    const point = centre(mirrored, "4");

    expect(point.x).toBeLessThan(viewport.width / 2);
    expect(target(point, { cards: mirrored, config })).toBe("4");
  });

  it("projects cards through the stage's perspective", () => {
    // Perspective distance 1000px, so a card 1000px back is drawn at half size
    const config = {
      ...queueConfig,
      perspective: 2,
      cardHeight: 0.5,
      cameraX: 0,
      cameraY: 0.5,
      hoverBand: 0.1,
    };
    const base = lay(config)[0];
    const card = { ...base, height: 500, scale: 1, z: -1000 };
    const cards = [
      { ...card, key: "0", rest: { x: 100, y: -50 } },
      { ...card, key: "1", rest: { x: 900, y: -450 } },
    ];
    const square = { width: 1000, height: 1000 };
    /**
     * Targets a card on the half-size stage.
     *
     * @param x - Pointer x in px.
     * @param y - Pointer y in px.
     * @returns The targeted key, or null.
     */
    const at = (x: number, y: number) =>
      target({ x, y }, { cards, config, viewport: square });

    // Drawn centre: half way from the camera (0, 500) to (600, 450)
    expect(at(300, 475)).toBe("0");
    expect(at(600, 450)).toBe(null);
  });
});
