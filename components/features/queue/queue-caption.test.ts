// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { captionFor, captionedPiece, formatCounter } from "./queue-caption";

describe("captionedPiece", () => {
  it("describes the focus card when nothing is hovered", () => {
    expect(captionedPiece({ position: 2.4, hovered: null, count: 24 })).toBe(2);
  });

  it("wraps the focus card by the piece count, both ways", () => {
    expect(captionedPiece({ position: 25.6, hovered: null, count: 24 })).toBe(
      2,
    );
    expect(captionedPiece({ position: -1, hovered: null, count: 24 })).toBe(23);
  });

  it("describes the hovered card over the focus card", () => {
    expect(captionedPiece({ position: 2, hovered: "29", count: 24 })).toBe(5);
  });

  it("gives nothing when there are no pieces", () => {
    expect(captionedPiece({ position: 0, hovered: null, count: 0 })).toBe(null);
  });
});

describe("formatCounter", () => {
  it("counts pieces from one, zero-padded to two digits", () => {
    expect(formatCounter(6, 24)).toBe("07 / 24");
  });

  it("pads to the width of a three-digit total", () => {
    expect(formatCounter(0, 120)).toBe("001 / 120");
  });
});

describe("captionFor", () => {
  it("leads with the piece's caption and suffixes its Project", () => {
    expect(
      captionFor({
        title: "Pertemps",
        caption: "Booking flow, mobile",
        disciplines: ["Design"],
      }),
    ).toBe("Booking flow, mobile — Pertemps");
  });

  it("falls back to the Project and its disciplines without a caption", () => {
    expect(
      captionFor({ title: "Pertemps", disciplines: ["Design", "Development"] }),
    ).toBe("Pertemps — Design + Development");
  });

  it("shows the Project alone when it has no caption or disciplines", () => {
    expect(captionFor({ title: "Pertemps", caption: "  " })).toBe("Pertemps");
  });
});
