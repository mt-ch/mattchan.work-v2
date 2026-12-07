// Shared modules
import type {
  ProjectBySlugQueryResult,
  ProjectsQueryResult,
} from "@/sanity.types";

// Local modules
import { NextUpCard } from "./next-up-card";
import { WorkAbout } from "./work-about";
import { WorkHeader } from "./work-header";
import { WorkInfo } from "./work-info";

type Project = NonNullable<ProjectBySlugQueryResult>;
type NextProject = ProjectsQueryResult[number];

/**
 * The Work page's sidebar: the Project's details and (desktop only) a card
 * for the next Project.
 *
 * @param props.project - The Project being shown.
 * @param props.nextProject - The Project to link to next, if there is another.
 * @returns The sidebar.
 */
export function WorkSidebar({
  project,
  nextProject,
}: {
  project: Project;
  nextProject?: NextProject;
}) {
  return (
    <aside className="relative col-span-12 flex h-[calc(100dvh-var(--space-xs)*2)] flex-col rounded-md bg-foreground lg:sticky lg:top-xs lg:col-span-4 lg:shrink-0 lg:self-start">
      <WorkHeader
        title={project.title ?? ""}
        disciplines={project.discipline ?? []}
      />

      <WorkAbout summary={project.summary ?? ""} />

      <WorkInfo
        dateCompleted={project.dateCompleted}
        engagement={project.engagement}
        disciplines={project.discipline ?? []}
      />

      <div className="mt-auto flex flex-col gap-sm">
        {nextProject ? (
          <div className="hidden lg:block">
            <NextUpCard project={nextProject} />
          </div>
        ) : null}
      </div>
    </aside>
  );
}
