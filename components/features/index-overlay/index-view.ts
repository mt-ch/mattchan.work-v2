// Shared modules
import type { AboutQueryResult, ProjectsQueryResult } from "@/sanity.types";

type ProjectDoc = ProjectsQueryResult[number];

/** The About bio as Portable Text blocks, with its links as annotations. */
export type AboutBio = NonNullable<NonNullable<AboutQueryResult>["bio"]>;

/** Year label for a Project still in progress. */
const ONGOING = "Ongoing";

/** One Project list row: a text link to the Project's Work page. */
export type ProjectRow = {
  /** Stable React key, the Project's document ID. */
  key: string;
  title: string;
  /** Slug of the Project's Work page, at `/work/{slug}`. */
  slug: string;
  /** The Project's disciplines as one label. */
  disciplineLabel: string;
  /** Year completed, or "Ongoing" when the Project has no completion date. */
  year: string;
};

/** What the Index displays, derived from About and the Projects. */
export type IndexView = {
  /** The owner's name for the expanded Identity card; empty when unset. */
  name: string;
  /** What the owner does, for the expanded Identity card; empty when unset. */
  headline: string;
  /** The About bio for the expanded card; null when unset, hiding About. */
  bio: AboutBio | null;
  /** Every Project with a slug, in Sanity order. */
  rows: ProjectRow[];
};

/**
 * Turns one Project into a Project list row.
 *
 * @param doc - The Project from the Projects query.
 * @param slug - The Project's slug, already checked to be set.
 * @returns The row.
 */
function toRow(doc: ProjectDoc, slug: string): ProjectRow {
  return {
    key: doc._id,
    title: doc.title ?? "",
    slug,
    disciplineLabel: (doc.discipline ?? []).join(", "),
    // ISO dates start with the year
    year: doc.dateCompleted ? doc.dateCompleted.slice(0, 4) : ONGOING,
  };
}

/**
 * Builds the Index's display data from the About record and the Projects.
 *
 * @param input.about - The About record, or null when none exists yet.
 * @param input.projects - Every Project, in Sanity order.
 * @returns The Index view.
 */
export function toIndexView({
  about,
  projects,
}: {
  about: AboutQueryResult;
  projects: ProjectsQueryResult;
}): IndexView {
  return {
    name: about?.name ?? "",
    headline: about?.headline ?? "",
    bio: about?.bio?.length ? about.bio : null,
    rows: projects.flatMap((doc) =>
      doc.slug?.current ? [toRow(doc, doc.slug.current)] : [],
    ),
  };
}
