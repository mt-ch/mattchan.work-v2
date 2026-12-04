// React and Next.js
import { cacheLife, cacheTag } from "next/cache";

// Shared modules
import { isCiSanityPlaceholder } from "@/sanity/env";

// Local modules
import { client } from "./client";
import {
  otherProjectsQuery,
  playgroundPiecesQuery,
  projectBySlugQuery,
  projectSlugsQuery,
  projectsQuery,
} from "./queries";
import { tags } from "./tags";

/**
 * Fetches every Project in display order. Cached until the `projects` tag is
 * revalidated.
 *
 * @returns All Projects.
 */
export async function getProjects() {
  "use cache";
  cacheLife("max");
  cacheTag(tags.projects);

  if (isCiSanityPlaceholder) return [];

  return client.fetch(projectsQuery);
}

/**
 * Fetches one Project by slug. Cached until the `projects` tag or that
 * Project's own tag is revalidated.
 *
 * @param slug - The Project's slug.
 * @returns The Project, or null when no Project has that slug.
 */
export async function getProject(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(tags.projects, tags.project(slug));

  if (isCiSanityPlaceholder) return null;

  return client.fetch(projectBySlugQuery, { slug });
}

/**
 * Fetches the slug of every Project, for static params. Cached until the
 * `projects` tag is revalidated.
 *
 * @returns The slug of each Project.
 */
export async function getProjectSlugs() {
  "use cache";
  cacheLife("max");
  cacheTag(tags.projects);

  if (isCiSanityPlaceholder) return [];

  return client.fetch(projectSlugsQuery);
}

/**
 * Fetches the first two Projects other than the current one, for the "more
 * work" section. Cached until the `projects` tag is revalidated.
 *
 * @param currentId - Document ID of the Project being viewed.
 * @returns Up to two other Projects.
 */
export async function getOtherProjects(currentId: string) {
  "use cache";
  cacheLife("max");
  cacheTag(tags.projects);

  if (isCiSanityPlaceholder) return [];

  return client.fetch(otherProjectsQuery, { currentId });
}

/**
 * Fetches every published Playground piece whose Project is live. Cached until
 * the `playground` tag or the `projects` tag (a rename changes tile labels)
 * is revalidated.
 *
 * @returns All Playground pieces with their Project's title and slug.
 */
export async function getPlaygroundPieces() {
  "use cache";
  cacheLife("max");
  cacheTag(tags.playground, tags.projects);

  if (isCiSanityPlaceholder) return [];

  return client.fetch(playgroundPiecesQuery);
}
