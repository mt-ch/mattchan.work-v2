// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { canRowOpen, toIndexView } from "./index-view";
import {
  imageCell,
  project,
  storyRow,
  textCell,
  videoCell,
} from "./test-fixtures";

/**
 * Builds the single row for a Project with the given story.
 *
 * @param story - The Project's story Rows.
 * @returns The Project list row.
 */
const rowWithStory = (story: ReturnType<typeof storyRow>[]) =>
  toIndexView({ about: null, projects: [project({ story })], pieces: [] })
    .rows[0];

describe("toIndexView Reel frames", () => {
  it("takes every image and video cell in story order, skipping text cells", () => {
    const row = rowWithStory([
      storyRow("r1", textCell("t1"), imageCell("i1")),
      storyRow("r2", videoCell("v1")),
      storyRow("r3", imageCell("i2"), textCell("t2")),
    ]);

    expect(row.frames.map((frame) => frame.key)).toEqual(["i1", "v1", "i2"]);
  });

  it("crops an image taller than wide to 1:1 and any other image to 3:2", () => {
    const row = rowWithStory([
      storyRow(
        "r1",
        imageCell("tall", 800, 1200),
        imageCell("wide", 1200, 800),
      ),
      storyRow("r2", imageCell("even", 1000, 1000)),
    ]);

    expect(row.frames.map((frame) => frame.ratio)).toEqual([
      "square",
      "wide",
      "wide",
    ]);
  });

  it("crops a video frame by its poster's dimensions", () => {
    const row = rowWithStory([
      storyRow(
        "r1",
        videoCell("tall", 900, 1600),
        videoCell("wide", 1600, 900),
      ),
    ]);

    expect(row.frames).toMatchObject([
      { ratio: "square", videoUrl: "https://cdn.example/tall.mp4" },
      { ratio: "wide", videoUrl: "https://cdn.example/wide.mp4" },
    ]);
  });

  it("marks a row with frames as able to open", () => {
    expect(canRowOpen(rowWithStory([storyRow("r1", imageCell("i1"))]))).toBe(
      true,
    );
  });

  it("marks a row with no frames as unable to open", () => {
    expect(canRowOpen(rowWithStory([storyRow("r1", textCell("t1"))]))).toBe(
      false,
    );
    expect(canRowOpen(rowWithStory([]))).toBe(false);
  });
});
