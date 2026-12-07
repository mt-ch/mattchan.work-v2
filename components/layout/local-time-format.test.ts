// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { formatLocalTime } from "./local-time-format";

describe("formatLocalTime", () => {
  it("uses GMT in winter", () => {
    const winter = new Date("2026-01-15T14:55:35Z");

    expect(formatLocalTime(winter)).toBe("14:55:35 GMT");
  });

  it("switches to the BST abbreviation and offset in summer", () => {
    const summer = new Date("2026-07-15T13:55:35Z");

    expect(formatLocalTime(summer)).toBe("14:55:35 BST");
  });

  it("formats in another timezone", () => {
    const moment = new Date("2026-01-15T14:55:35Z");

    expect(formatLocalTime(moment, "Asia/Tokyo")).toMatch(/^23:55:35 \S+$/);
  });
});
