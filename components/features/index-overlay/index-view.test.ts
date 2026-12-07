// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { toIndexView } from "./index-view";
import { about, project } from "./test-fixtures";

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

    expect(rows).toEqual([
      {
        key: "p1",
        title: "Pertemps",
        slug: "pertemps",
        disciplineLabel: "Product design",
        year: "2024",
      },
      {
        key: "p2",
        title: "Wayfinder",
        slug: "wayfinder",
        disciplineLabel: "Engineering",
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

    expect(rows[0].disciplineLabel).toBe("Product design, Engineering");
  });

  it("gives an empty discipline label to a Project without disciplines", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ discipline: null })],
    });

    expect(rows[0].disciplineLabel).toBe("");
  });

  it("leaves out a Project without a slug, since it has no Work page", () => {
    const { rows } = toIndexView({
      about: null,
      projects: [project({ slug: null }), project({ _id: "p2" })],
    });

    expect(rows.map((row) => row.key)).toEqual(["p2"]);
  });

  it("takes the owner's name and headline from About", () => {
    const view = toIndexView({
      about: about({ name: "Matt Chan", headline: "Designer and engineer" }),
      projects: [],
    });

    expect(view).toMatchObject({
      name: "Matt Chan",
      headline: "Designer and engineer",
    });
  });

  it("has an empty name and headline when there is no About", () => {
    const view = toIndexView({ about: null, projects: [] });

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

    const view = toIndexView({ about: about({ bio }), projects: [] });

    expect(view.bio).toEqual(bio);
  });

  it("has no bio when About has none, so the About section hides", () => {
    expect(toIndexView({ about: null, projects: [] }).bio).toBeNull();
    expect(
      toIndexView({ about: about({ bio: [] }), projects: [] }).bio,
    ).toBeNull();
  });
});
