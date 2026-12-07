// Shared modules
import type { AboutQueryResult, ProjectsQueryResult } from "@/sanity.types";

/** One Project as the Projects query returns it. */
export type ProjectDoc = ProjectsQueryResult[number];

/**
 * Builds a dated Project with a slug, for overriding per test.
 *
 * @param over - Fields to replace.
 * @returns The Project.
 */
export const project = (over: Partial<ProjectDoc> = {}): ProjectDoc => ({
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

/**
 * Builds an About record with only the name set, for overriding per test.
 *
 * @param over - Fields to replace.
 * @returns The About record.
 */
export const about = (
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
