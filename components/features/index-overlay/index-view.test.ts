// Third-party libraries
import { describe, expect, it } from "vitest";

// Shared modules
import type { AboutQueryResult, ProjectsQueryResult } from "@/sanity.types";

// Local modules
import { toIndexView } from "./index-view";

type ProjectDoc = ProjectsQueryResult[number];

const project = (over: Partial<ProjectDoc> = {}): ProjectDoc => ({
  _id: "p1",
  _updatedAt: "2026-01-01T00:00:00Z",
  title: "Pertemps",
  slug: { _type: "slug", current: "pertemps" },
  summary: null,
  discipline: ["Product design"],
  dateCompleted: "2024-05-01",
  coverImage: null,
  coverVideoUrl: null,
  order: 0,
  seo: null,
  ...over,
});

const about = (
  over: Partial<NonNullable<AboutQueryResult>> = {},
): AboutQueryResult => ({
  _id: "about",
  _updatedAt: "2026-01-01T00:00:00Z",
  name: "Matt Chan",
  headline: null,
  bio: null,
  availability: null,
  resumeUrl: null,
  email: null,
  githubUrl: null,
  linkedinUrl: null,
  seo: null,
  siteName: null,
  titleTemplate: null,
  defaultMetaDescription: null,
  defaultOgImage: null,
  ...over,
});

describe("toIndexView", () => {
  it("lists each Project as a row in the order given, linking by slug", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [
        project(),
        project({
          _id: "p2",
          title: "Wayfinder",
          slug: { _type: "slug", current: "wayfinder" },
          discipline: ["Engineering"],
          dateCompleted: "2021-11-30",
        }),
      ],
    });

    expect(rows).toMatchObject([
      {
        key: "p1",
        title: "Pertemps",
        slug: "pertemps",
        discipline: "Product design",
        year: "2024",
      },
      {
        key: "p2",
        title: "Wayfinder",
        slug: "wayfinder",
        discipline: "Engineering",
        year: "2021",
      },
    ]);
  });

  it('shows "Ongoing" in place of the year when a Project has no completion date', () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ dateCompleted: null })],
    });

    expect(rows[0].year).toBe("Ongoing");
  });

  it("has no rows when there are no Projects", () => {
    expect(toIndexView({ about: null, projects: [] }).rows).toEqual([]);
  });

  it("joins several disciplines into one label", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ discipline: ["Product design", "Engineering"] })],
    });

    expect(rows[0].discipline).toBe("Product design, Engineering");
  });

  it("gives an empty discipline label to a Project without disciplines", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ discipline: null })],
    });

    expect(rows[0].discipline).toBe("");
  });

  it("leaves out a Project without a slug, since it has no Work page", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ slug: null }), project({ _id: "p2" })],
    });

    expect(rows.map((row) => row.key)).toEqual(["p2"]);
  });
});

describe("toIndexView Preview", () => {
  const image = {
    _type: "image" as const,
    asset: { _type: "reference" as const, _ref: "image-abc-10x10-jpg" },
    metadata: null,
  };

  it("gives each row its summary and cover image for the Preview", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ summary: "A hiring platform.", coverImage: image })],
    });

    expect(rows[0].preview).toEqual({
      summary: "A hiring platform.",
      cover: { kind: "image", image },
    });
  });

  it("prefers a cover video, with the cover image as its poster", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [
        project({ coverImage: image, coverVideoUrl: "https://v.test/a.mp4" }),
      ],
    });

    expect(rows[0].preview.cover).toEqual({
      kind: "video",
      src: "https://v.test/a.mp4",
      poster: image,
    });
  });

  it("has no cover when the Project has neither image nor video", () => {
    const { rows } = toIndexView({ about: null, projects: [project()] });

    expect(rows[0].preview).toEqual({ summary: "", cover: null });
  });

  it("carries the About bio for the Preview at rest", () => {
    const bio = [{ _type: "block" as const, _key: "b1", children: [] }];

    expect(toIndexView({ about: about({ bio }), projects: [] }).bio).toEqual(
      bio,
    );
    expect(toIndexView({ about: null, projects: [] }).bio).toEqual([]);
  });
});

describe("toIndexView Recent", () => {
  const dated = (id: string, dateCompleted: string | null) =>
    project({
      _id: id,
      title: id,
      slug: { _type: "slug", current: id },
      dateCompleted,
    });

  it("lists the latest Projects first by completion date, linking by slug", () => {
    const { recent } = toIndexView({
      about: null,
      projects: [dated("a", "2021-03-01"), dated("b", "2024-06-01")],
    });

    expect(recent).toEqual([
      { key: "b", title: "b", slug: "b", year: "2024" },
      { key: "a", title: "a", slug: "a", year: "2021" },
    ]);
  });

  it("shows only the latest three Projects", () => {
    const { recent } = toIndexView({
      about: null,
      projects: [
        dated("a", "2020-01-01"),
        dated("b", "2023-01-01"),
        dated("c", "2021-01-01"),
        dated("d", "2022-01-01"),
      ],
    });

    expect(recent.map((entry) => entry.key)).toEqual(["b", "d", "c"]);
  });

  it("leaves out Projects without a completion date", () => {
    const { recent } = toIndexView({
      about: null,
      projects: [dated("ongoing", null), dated("done", "2019-01-01")],
    });

    expect(recent.map((entry) => entry.key)).toEqual(["done"]);
  });
});
