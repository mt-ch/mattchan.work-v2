// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { advanceReel, reelCopies } from "./reel-scroll";

describe("reelCopies", () => {
  it("adds copies until one set can scroll fully past the viewport", () => {
    // 900px of frames in a 1000px Reel: two copies leave the second gapped
    expect(reelCopies(1000, 900)).toBe(3);
  });

  it("keeps two copies for a Reel already wider than its viewport", () => {
    expect(reelCopies(400, 1200)).toBe(2);
  });

  it("lays out up to the cap when that still loops without a gap", () => {
    // 150px in 1000px: 7 copies fill the Reel behind the one scrolling away
    expect(reelCopies(1000, 150, 8)).toBe(8);
  });

  it("sits still on one copy when a seamless loop would need more than the cap", () => {
    // 140px in 1000px needs 9 copies; 8 would run out and snap back
    expect(reelCopies(1000, 140, 8)).toBe(1);
    expect(reelCopies(1000, 10, 8)).toBe(1);
  });

  it("uses one copy before anything is measured", () => {
    expect(reelCopies(1000, 0)).toBe(1);
  });
});

describe("advanceReel", () => {
  it("moves forward at the given speed", () => {
    expect(advanceReel(100, 0.5, 40, 1200)).toBeCloseTo(120);
  });

  it("jumps back one set as it passes the end of the first copy", () => {
    expect(advanceReel(1190, 0.5, 40, 1200)).toBeCloseTo(10);
  });

  it("wraps an offset the visitor scrolled past several copies", () => {
    expect(advanceReel(2500, 0, 40, 1200)).toBeCloseTo(100);
  });

  it("stays put before anything is measured", () => {
    expect(advanceReel(100, 0.5, 40, 0)).toBe(100);
  });
});
