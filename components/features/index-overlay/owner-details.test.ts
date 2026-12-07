// Third-party libraries
import { describe, expect, it } from "vitest";

// Shared modules
import type { AboutQueryResult } from "@/sanity.types";

// Local modules
import { toOwnerDetails } from "./owner-details";

type About = NonNullable<AboutQueryResult>;

/**
 * Builds an About record with every field set, for overriding per test.
 *
 * @param over - Fields to replace.
 * @returns The About record.
 */
const about = (over: Partial<About> = {}): About => ({
  _id: "about",
  _updatedAt: "2026-01-01T00:00:00Z",
  name: "Matt Chan",
  headline: "Designer",
  bio: null,
  availability: { status: "Open to work", isAvailable: true },
  resumeUrl: "https://example.com/cv.pdf",
  email: "hi@example.com",
  githubUrl: "https://github.com/example",
  linkedinUrl: "https://linkedin.com/in/example",
  seo: null,
  siteName: null,
  titleTemplate: null,
  defaultMetaDescription: null,
  defaultOgImage: null,
  ...over,
});

describe("toOwnerDetails", () => {
  it("gives availability, the GitHub, LinkedIn and Résumé links in that order, and email", () => {
    const details = toOwnerDetails(about());

    expect(details.availability).toEqual({
      status: "Open to work",
      isAvailable: true,
    });
    expect(details.links.map(({ label, href }) => [label, href])).toEqual([
      ["GitHub", "https://github.com/example"],
      ["LinkedIn", "https://linkedin.com/in/example"],
      ["Resume", "https://example.com/cv.pdf"],
    ]);
    expect(details.email).toBe("hi@example.com");
  });

  it("gives the name and headline the card's header shows", () => {
    const details = toOwnerDetails(about());

    expect(details.name).toBe("Matt Chan");
    expect(details.headline).toBe("Designer");
  });

  it("leaves everything out when there is no About", () => {
    expect(toOwnerDetails(null)).toEqual({
      name: "",
      headline: "",
      availability: null,
      links: [],
      email: null,
    });
  });

  it("leaves everything out when no field is set", () => {
    const details = toOwnerDetails(
      about({
        availability: { status: null, isAvailable: true },
        resumeUrl: null,
        email: null,
        githubUrl: null,
        linkedinUrl: null,
      }),
    );

    expect(details).toMatchObject({
      availability: null,
      links: [],
      email: null,
    });
  });

  it("leaves out an empty email and availability with an empty status", () => {
    const details = toOwnerDetails(
      about({ email: "", availability: { status: "", isAvailable: true } }),
    );

    expect(details.email).toBeNull();
    expect(details.availability).toBeNull();
  });

  it("shows a status without an indicator as unavailable", () => {
    const details = toOwnerDetails(
      about({ availability: { status: "Busy", isAvailable: null } }),
    );

    expect(details.availability).toEqual({
      status: "Busy",
      isAvailable: false,
    });
  });
});
