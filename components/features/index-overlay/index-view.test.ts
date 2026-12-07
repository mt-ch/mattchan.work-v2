// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { toIndexView } from "./index-view";
import { about, piece, project } from "./test-fixtures";

describe("toIndexView", () => {
  it("falls back to the first Playground piece when About chooses no New piece", () => {
    const { newPiece } = toIndexView({
      about: about({ newPieceId: null }),
      projects: [],
      pieces: [piece({ _id: "first" }), piece({ _id: "second" })],
    });

    expect(newPiece?.key).toBe("first");
  });

  it("uses the New piece chosen in About", () => {
    const { newPiece } = toIndexView({
      about: about({ newPieceId: "second" }),
      projects: [],
      pieces: [piece({ _id: "first" }), piece({ _id: "second" })],
    });

    expect(newPiece?.key).toBe("second");
  });

  it("has no New piece when there are no Playground pieces", () => {
    const { newPiece } = toIndexView({
      about: about({ newPieceId: "gone" }),
      projects: [],
      pieces: [],
    });

    expect(newPiece).toBeNull();
  });

  it("labels the New piece with its Project's year and title and its caption, linking to the Work page", () => {
    const { newPiece } = toIndexView({
      about: null,
      projects: [],
      pieces: [
        piece({
          projectTitle: "Branding",
          projectSlug: "branding",
          projectDateCompleted: "2026-02-14",
          caption: "Logomark",
        }),
      ],
    });

    expect(newPiece).toMatchObject({
      year: "2026",
      title: "Branding",
      slug: "branding",
      caption: "Logomark",
    });
  });

  it('labels a New piece from an unfinished Project "Ongoing", with no caption when unset', () => {
    const { newPiece } = toIndexView({
      about: null,
      projects: [],
      pieces: [piece({ projectDateCompleted: null, caption: null })],
    });

    expect(newPiece).toMatchObject({ year: "Ongoing", caption: "" });
  });

  it("keeps the New piece's orientation, image and video", () => {
    const { newPiece } = toIndexView({
      about: null,
      projects: [],
      pieces: [
        piece({
          orientation: "landscape",
          videoUrl: "https://cdn.sanity.io/files/x/y/clip.mp4",
        }),
      ],
    });

    expect(newPiece).toMatchObject({
      orientation: "landscape",
      image: { asset: { _ref: "image-piece1-800x1000-jpg" } },
      videoUrl: "https://cdn.sanity.io/files/x/y/clip.mp4",
    });
  });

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
      pieces: [],
    });

    expect(rows).toEqual([
      {
        key: "p1",
        title: "Pertemps",
        slug: "pertemps",
        disciplineLabel: "Product design",
        year: "2024",
        frames: [],
      },
      {
        key: "p2",
        title: "Wayfinder",
        slug: "wayfinder",
        disciplineLabel: "Engineering",
        year: "2021",
        frames: [],
      },
    ]);
  });

  it('shows "Ongoing" in place of the year when a Project has no completion date', () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ dateCompleted: null })],
      pieces: [],
    });

    expect(rows[0].year).toBe("Ongoing");
  });

  it("has no rows when there are no Projects", () => {
    expect(toIndexView({ about: null, projects: [], pieces: [] }).rows).toEqual(
      [],
    );
  });

  it("joins several disciplines into one label", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ discipline: ["Product design", "Engineering"] })],
      pieces: [],
    });

    expect(rows[0].disciplineLabel).toBe("Product design, Engineering");
  });

  it("gives an empty discipline label to a Project without disciplines", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ discipline: null })],
      pieces: [],
    });

    expect(rows[0].disciplineLabel).toBe("");
  });

  it("leaves out a Project without a slug, since it has no Work page", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ slug: null }), project({ _id: "p2" })],
      pieces: [],
    });

    expect(rows.map((row) => row.key)).toEqual(["p2"]);
  });

  it("takes the owner's name and headline from About", () => {
    const view = toIndexView({
      about: about({ name: "Matt Chan", headline: "Designer and engineer" }),
      projects: [],
      pieces: [],
    });

    expect(view).toMatchObject({
      name: "Matt Chan",
      headline: "Designer and engineer",
    });
  });

  it("has an empty name and headline when there is no About", () => {
    const view = toIndexView({ about: null, projects: [], pieces: [] });

    expect(view).toMatchObject({ name: "", headline: "" });
  });

  it("passes the About bio through for the About section", () => {
    const bio = [
      {
        _type: "block" as const,
        _key: "b1",
        children: [{ _type: "span" as const, _key: "s1", text: "Hello." }],
      },
    ];

    const view = toIndexView({
      about: about({ bio }),
      projects: [],
      pieces: [],
    });

    expect(view.bio).toEqual(bio);
  });

  it("has no bio when About has none, so the About section hides", () => {
    expect(
      toIndexView({ about: null, projects: [], pieces: [] }).bio,
    ).toBeNull();
    expect(
      toIndexView({ about: about({ bio: [] }), projects: [], pieces: [] }).bio,
    ).toBeNull();
  });
});
