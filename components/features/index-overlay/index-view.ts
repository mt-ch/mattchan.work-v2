// Shared modules
import type { AboutQueryResult, ProjectsQueryResult } from "@/sanity.types";

// Local modules
import { toOwnerDetails, type OwnerDetails } from "./owner-details";

type ProjectDoc = ProjectsQueryResult[number];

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
  discipline: string;
  /** The Project's disciplines, for filtering. */
  disciplines: string[];
  /** Year completed, or "Ongoing" when the Project has no completion date. */
  year: string;
};

/** What the Index displays, derived from About and the Projects. */
export type IndexView = {
  /** Every Project with a slug, in Sanity order. */
  rows: ProjectRow[];
  /** Every Project's disciplines, once each, in alphabetical order. */
  disciplines: string[];
  /** How many Projects the Index lists. */
  projectCount: number;
  /** The owner's details from About for the expanded Identity card. */
  owner: OwnerDetails;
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
    discipline: (doc.discipline ?? []).join(", "),
    disciplines: doc.discipline ?? [],
    year: doc.dateCompleted?.slice(0, 4) ?? ONGOING,
  };
}

/**
 * Collects the disciplines across Projects, deduped and sorted so the list
 * keeps its order when Projects are reordered.
 *
 * @param projects - Every Project.
 * @returns The disciplines.
 */
function toDisciplines(projects: ProjectsQueryResult): string[] {
  const all = new Set(projects.flatMap((doc) => doc.discipline ?? []));

  return [...all].sort((a, b) => a.localeCompare(b));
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
  const rows = projects.flatMap((doc) =>
    doc.slug?.current ? [toRow(doc, doc.slug.current)] : [],
  );

  return {
    rows,
    disciplines: toDisciplines(projects),
    projectCount: rows.length,
    owner: toOwnerDetails(about),
  };
}

/**
 * Narrows the Project list to one discipline.
 *
 * @param rows - The Project list rows.
 * @param discipline - The chosen discipline, or null for every Project.
 * @returns The rows in that discipline, in order.
 */
export function filterRows(
  rows: ProjectRow[],
  discipline: string | null,
): ProjectRow[] {
  if (!discipline) return rows;

  return rows.filter((row) => row.disciplines.includes(discipline));
}
