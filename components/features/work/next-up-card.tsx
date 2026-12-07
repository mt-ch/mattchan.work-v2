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
      className="group flex flex-row items-center justify-between gap-xs rounded-md bg-surface p-sm type-mono-small lg:rounded-none lg:bg-transparent lg:p-0"
    >
      <div className="flex flex-col gap-2xs">
        <span className="text-small text-muted">NEXT UP [SCROLL]</span>
        <span className="text-small text-foreground group-hover:underline">
          {project.title}
        </span>
        <span className="text-small text-muted">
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
