// Shared modules
import type {
  AboutQueryResult,
  PlaygroundPiecesQueryResult,
  ProjectsQueryResult,
} from "@/sanity.types";

// Local modules
import { toReelFrames, type ReelFrame } from "./reel-frames";

type ProjectDoc = ProjectsQueryResult[number];
type PieceDoc = PlaygroundPiecesQueryResult[number];

/** The About bio as Portable Text blocks, with its links as annotations. */
export type AboutBio = NonNullable<NonNullable<AboutQueryResult>["bio"]>;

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
  /** The Reel shown while the row is open, in story order; empty when it can't open. */
  frames: ReelFrame[];
};

/**
 * Whether a Project list row can open: only rows whose Reel has frames do.
 *
 * @param row - The row.
 * @returns True when the row has a Reel to show.
 */
export function canRowOpen(row: ProjectRow): boolean {
  return row.frames.length > 0;
}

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
  /** The New piece for the foot of the expanded card; null hides the section. */
  newPiece: NewPiece | null;
};

/** The New piece: one Playground piece shown at the foot of the expanded card. */
export type NewPiece = {
  /** Stable React key, the Playground piece's document ID. */
  key: string;
  /** Slug of the piece's Project's Work page, at `/work/{slug}`. */
  slug: string;
  /** The piece's Project's title. */
  title: string;
  /** The Project's year completed, or "Ongoing". */
  year: string;
  /** The piece's caption; empty when unset. */
  caption: string;
  /** The piece's shape: portrait is 4:5, landscape is 3:2. */
  orientation: "portrait" | "landscape";
  /** The image, and the poster when there is a video. */
  image: NonNullable<PieceDoc["image"]>;
  /** Muted looping video over the image, if any. */
  videoUrl: string | null;
};

/**
 * Labels a Project's year from its completion date.
 *
 * @param dateCompleted - ISO completion date, if the Project is finished.
 * @returns The year, or "Ongoing" when there is no date.
 */
function yearLabel(dateCompleted: string | null): string {
  // ISO dates start with the year
  return dateCompleted ? dateCompleted.slice(0, 4) : ONGOING;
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
    year: yearLabel(doc.dateCompleted),
    frames: toReelFrames(doc.story),
  };
}

/**
 * Picks the New piece: the one About chooses, else the first Playground piece.
 *
 * @param chosenId - ID of the piece chosen in About, if any.
 * @param pieces - Every Playground piece, in Studio order.
 * @returns The New piece, or null when there are no Playground pieces.
 */
function toNewPiece(
  chosenId: string | null | undefined,
  pieces: PlaygroundPiecesQueryResult,
): NewPiece | null {
  // A chosen piece missing from the list (unpublished, say) falls back too
  const doc: PieceDoc | undefined =
    pieces.find((p) => p._id === chosenId) ?? pieces[0];
  // The query only returns pieces with an image and a titled, slugged Project
  if (!doc?.image) return null;

  return {
    key: doc._id,
    slug: doc.projectSlug ?? "",
    title: doc.projectTitle ?? "",
    year: yearLabel(doc.projectDateCompleted),
    caption: doc.caption ?? "",
    orientation: doc.orientation ?? "portrait",
    image: doc.image,
    videoUrl: doc.videoUrl,
  };
}

/**
 * Builds the Index's display data from the About record and the Projects.
 *
 * @param input.about - The About record, or null when none exists yet.
 * @param input.projects - Every Project, in Sanity order.
 * @param input.pieces - Every Playground piece, in Studio order.
 * @returns The Index view.
 */
export function toIndexView({
  about,
  projects,
  pieces,
}: {
  about: AboutQueryResult;
  projects: ProjectsQueryResult;
  pieces: PlaygroundPiecesQueryResult;
}): IndexView {
  return {
    name: about?.name ?? "",
    headline: about?.headline ?? "",
    bio: about?.bio?.length ? about.bio : null,
    rows: projects.flatMap((doc) =>
      doc.slug?.current ? [toRow(doc, doc.slug.current)] : [],
    ),
    newPiece: toNewPiece(about?.newPieceId, pieces),
  };
}
