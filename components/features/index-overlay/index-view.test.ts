// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { filterRows, toIndexView } from "./index-view";
import { project } from "./test-fixtures";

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
        disciplineLabel: "Product design",
        disciplines: ["Product design"],
        year: "2024",
      },
      {
        key: "p2",
        title: "Wayfinder",
        slug: "wayfinder",
        disciplineLabel: "Engineering",
        disciplines: ["Engineering"],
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

  it("counts the Projects listed in the Index", () => {
    const view = toIndexView({
      about: null,
      projects: [
        project(),
        project({ _id: "p2" }),
        project({ _id: "p3", slug: null }),
      ],
    });

    expect(view.projectCount).toBe(2);
  });

  it("counts zero Projects when there are none", () => {
    expect(toIndexView({ about: null, projects: [] }).projectCount).toBe(0);
  });

  it("has no owner details when there is no About", () => {
    expect(toIndexView({ about: null, projects: [] }).owner).toEqual({
      name: "",
      headline: "",
      availability: null,
      links: [],
      email: null,
    });
  });
});

describe("toIndexView disciplines", () => {
  it("lists every discipline once, in alphabetical order", () => {
    const { disciplines } = toIndexView({
      about: null,
      projects: [
        project({ discipline: ["Product design", "Engineering"] }),
        project({ _id: "p2", discipline: ["Branding", "Engineering"] }),
      ],
    });

    expect(disciplines).toEqual(["Branding", "Engineering", "Product design"]);
  });

  it("skips Projects without disciplines", () => {
    const { disciplines } = toIndexView({
      about: null,
      projects: [
        project({ discipline: null }),
        project({ _id: "p2", discipline: [] }),
        project({ _id: "p3", discipline: ["Engineering"] }),
      ],
    });

    expect(disciplines).toEqual(["Engineering"]);
  });
});

describe("filterRows", () => {
  const { rows } = toIndexView({
    about: null,
    projects: [
      project({ discipline: ["Product design", "Engineering"] }),
      project({
        _id: "p2",
        slug: { _type: "slug", current: "b" },
        discipline: ["Branding"],
      }),
      project({
        _id: "p3",
        slug: { _type: "slug", current: "c" },
        discipline: null,
      }),
    ],
  });

  it("keeps only the Projects in the chosen discipline, in order", () => {
    expect(filterRows(rows, "Engineering").map((row) => row.key)).toEqual([
      "p1",
    ]);
    expect(filterRows(rows, "Branding").map((row) => row.key)).toEqual(["p2"]);
  });

  it("keeps every Project when no discipline is chosen", () => {
    expect(filterRows(rows, null).map((row) => row.key)).toEqual([
      "p1",
      "p2",
      "p3",
    ]);
  });
});
