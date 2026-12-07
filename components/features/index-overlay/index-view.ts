// Shared modules
import type { AboutQueryResult, ProjectsQueryResult } from "@/sanity.types";

// Local modules
import { toOwnerDetails, type OwnerDetails } from "./owner-details";

type ProjectDoc = ProjectsQueryResult[number];

/** The Project's cover image as returned by the Projects query. */
export type CoverImage = NonNullable<ProjectDoc["coverImage"]>;

/** The About bio, as Portable Text blocks. */
export type Bio = NonNullable<NonNullable<AboutQueryResult>["bio"]>;

/** Year label for a Project still in progress. */
const ONGOING = "Ongoing";

/** How many Projects the Preview's Recent strip shows. */
const RECENT_COUNT = 3;

/** A Project's cover: a muted looping video (with optional poster) or an image. */
export type Cover =
  | { kind: "video"; src: string; poster: CoverImage | null }
  | { kind: "image"; image: CoverImage };

/** What the Preview shows while a row is hovered or focused. */
export type ProjectPreview = {
  summary: string;
  /** The cover, or null when the Project has neither image nor video. */
  cover: Cover | null;
};

/** One Project list row: a text link to the Project's Work page. */
export type ProjectRow = {
  /** Stable React key, the Project's document ID. */
  key: string;
  title: string;
  /** Slug of the Project's Work page, at `/work/{slug}`. */
  slug: string;
  /** The Project's disciplines as one label. */
  disciplineLabel: string;
  /** The Project's disciplines, for filtering. */
  disciplines: string[];
  /** Year completed, or "Ongoing" when the Project has no completion date. */
  year: string;
  /** What the Preview shows for this row. */
  preview: ProjectPreview;
};

/** One entry in the Preview's Recent strip, linking to a Work page. */
export type RecentProject = {
  /** Stable React key, the Project's document ID. */
  key: string;
  title: string;
  /** Slug of the Project's Work page, at `/work/{slug}`. */
  slug: string;
  /** Year completed. */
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
  /** The About bio the Preview shows at rest; empty when there is none. */
  bio: Bio;
  /** The latest completed Projects, newest first. */
  recent: RecentProject[];
};

/**
 * Reads the year from an ISO completion date.
 *
 * @param date - The date, as `YYYY-MM-DD`.
 * @returns The year, as `YYYY`.
 */
function toYear(date: string): string {
  return date.slice(0, 4);
}

/**
 * Picks a Project's cover, preferring the video with the image as poster.
 *
 * @param doc - The Project from the Projects query.
 * @returns The cover, or null when there is neither image nor video.
 */
function toCover(doc: ProjectDoc): Cover | null {
  if (doc.coverVideoUrl) {
    return { kind: "video", src: doc.coverVideoUrl, poster: doc.coverImage };
  }

  return doc.coverImage ? { kind: "image", image: doc.coverImage } : null;
}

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
    disciplines: doc.discipline ?? [],
    year: doc.dateCompleted ? toYear(doc.dateCompleted) : ONGOING,
    preview: { summary: doc.summary ?? "", cover: toCover(doc) },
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
 * Picks the Preview's Recent strip: the latest dated Projects with a Work
 * page, newest first.
 *
 * @param projects - Every Project, in Sanity order.
 * @returns Up to three Recent entries.
 */
function toRecent(projects: ProjectsQueryResult): RecentProject[] {
  const entries = projects.flatMap((doc) => {
    const slug = doc.slug?.current;
    const date = doc.dateCompleted;
    if (!slug || !date) return [];

    return [{ date, key: doc._id, title: doc.title ?? "", slug }];
  });

  // ISO dates sort as strings
  entries.sort((a, b) => b.date.localeCompare(a.date));

  return entries.slice(0, RECENT_COUNT).map(({ date, ...entry }) => ({
    ...entry,
    year: toYear(date),
  }));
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
    bio: about?.bio ?? [],
    recent: toRecent(projects),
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
