// Shared modules
import type {
  AboutQueryResult,
  PlaygroundPiecesQueryResult,
  ProjectsQueryResult,
} from "@/sanity.types";

/** One Project as the Projects query returns it. */
export type ProjectDoc = ProjectsQueryResult[number];

/** One Playground piece as the Playground pieces query returns it. */
export type PieceDoc = PlaygroundPiecesQueryResult[number];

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
  story: null,
  ...over,
});

/** One story Row as the Projects query returns it. */
type StoryRow = NonNullable<ProjectDoc["story"]>[number];

/** One cell of a story Row as the Projects query returns it. */
export type StoryCell = NonNullable<StoryRow["items"]>[number];

/**
 * Builds a Sanity image of the given size, as the Projects query returns it.
 *
 * @param width - The source image's width in px.
 * @param height - The source image's height in px.
 * @returns The image.
 */
const storyImage = (width: number, height: number) => ({
  _type: "image" as const,
  asset: { _type: "reference" as const, _ref: `image-${width}x${height}` },
  metadata: {
    lqip: null,
    dimensions: {
      _type: "sanity.imageDimensions" as const,
      width,
      height,
      aspectRatio: width / height,
    },
  },
});

/**
 * Builds an image cell whose image has the given size.
 *
 * @param key - The cell's key.
 * @param width - The image's width in px.
 * @param height - The image's height in px.
 * @returns The cell.
 */
export const imageCell = (
  key: string,
  width = 1500,
  height = 1000,
): StoryCell => ({
  _key: key,
  _type: "imageCell",
  image: { ...storyImage(width, height), alt: "Alt" },
});

/**
 * Builds a video cell whose poster has the given size.
 *
 * @param key - The cell's key.
 * @param width - The poster's width in px.
 * @param height - The poster's height in px.
 * @returns The cell.
 */
export const videoCell = (
  key: string,
  width = 1500,
  height = 1000,
): StoryCell => ({
  _key: key,
  _type: "videoCell",
  videoUrl: `https://cdn.example/${key}.mp4`,
  poster: storyImage(width, height),
});

/**
 * Builds a text cell.
 *
 * @param key - The cell's key.
 * @returns The cell.
 */
export const textCell = (key: string): StoryCell => ({
  _key: key,
  _type: "textCell",
});

/**
 * Builds a story Row holding the given cells.
 *
 * @param key - The Row's key.
 * @param items - The Row's cells.
 * @returns The Row.
 */
export const storyRow = (key: string, ...items: StoryCell[]): StoryRow => ({
  _key: key,
  items,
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
  newPieceId: null,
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

/**
 * Builds a portrait image Playground piece of a dated Project, for overriding
 * per test.
 *
 * @param over - Fields to replace.
 * @returns The Playground piece.
 */
export const piece = (over: Partial<PieceDoc> = {}): PieceDoc => ({
  _id: "piece1",
  image: {
    _type: "image",
    asset: { _ref: "image-piece1-800x1000-jpg", _type: "reference" },
    metadata: { lqip: "data:image/jpeg;base64,x" },
  },
  videoUrl: null,
  orientation: "portrait",
  caption: null,
  projectTitle: "Pertemps",
  projectSlug: "pertemps",
  projectDateCompleted: "2024-05-01",
  projectDisciplines: ["Development"],
  ...over,
});
