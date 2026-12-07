// Shared modules
import type { AboutQueryResult, ProjectsQueryResult } from "@/sanity.types";

// Local modules
import { toReelFrames, type ReelFrame } from "./reel-frames";

type ProjectDoc = ProjectsQueryResult[number];

/** Year label for a Project still in progress. */
const ONGOING = "Ongoing";

/**
 * One Project list row: a link to the Project's Work page that can open to
 * show its Reel.
 */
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
  /** The Reel shown while the row is open, in story order. */
  frames: ReelFrame[];
  /** Whether the row can open; false when its Reel has no frames. */
  canOpen: boolean;
};

/** What the Index displays, derived from About and the Projects. */
export type IndexView = {
  /** The owner's name for the expanded Identity card; empty when unset. */
  name: string;
  /** What the owner does, for the expanded Identity card; empty when unset. */
  headline: string;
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
  const frames = toReelFrames(doc.story);

  return {
    key: doc._id,
    title: doc.title ?? "",
    slug,
    disciplineLabel: (doc.discipline ?? []).join(", "),
    // ISO dates start with the year
    year: doc.dateCompleted ? doc.dateCompleted.slice(0, 4) : ONGOING,
    frames,
    canOpen: frames.length > 0,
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
    rows: projects.flatMap((doc) =>
      doc.slug?.current ? [toRow(doc, doc.slug.current)] : [],
    ),
  };
}
