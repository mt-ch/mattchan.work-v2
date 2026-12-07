// React and Next.js
import Link from "next/link";

// Shared modules
import { MediaFrame } from "@/components/ui/media-frame";
import type { ProjectsQueryResult } from "@/sanity.types";

type NextProject = ProjectsQueryResult[number];

/**
 * Sidebar footer linking to the next Project, with its title, disciplines
 * and cover. Hover underlines the title; the [SCROLL] text is a label only.
 *
 * @param props.project - The Project to link to.
 * @returns The section, or nothing when the Project has no slug.
 */
export function NextUpCard({ project }: { project: NextProject }) {
  const slug = project.slug?.current;
  if (!slug) return null;

  const cover = project.coverImage;

  return (
    <Link
      href={`/work/${slug}`}
      className="group flex flex-row items-center justify-between gap-md bg-surface p-xs lg:bg-transparent"
    >
      <div className="flex flex-col">
        <span className="type-mono-caption mb-md text-muted">
          NEXT UP [SCROLL]
        </span>
        <span className="type-mono-caption text-surface group-hover:underline">
          {project.title}
        </span>
        <span className="type-mono-caption text-muted">
          {(project.discipline ?? []).join(" + ")}
        </span>
      </div>
      {cover?.asset ? (
        <div className="size-18">
          <MediaFrame image={cover} alt={project.title ?? ""} ratio="square" />
        </div>
      ) : null}
    </Link>
  );
}
