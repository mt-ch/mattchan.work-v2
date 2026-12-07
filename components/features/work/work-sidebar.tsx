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
    <aside className="type-mono-small relative col-span-12 flex flex-col rounded-md bg-surface p-sm lg:sticky lg:top-0 lg:col-span-4 lg:h-dvh lg:shrink-0 lg:self-start">
      <WorkHeader
        title={project.title ?? ""}
        disciplines={project.discipline ?? []}
      />

      <div className="border-t border-muted pt-sm">
        <WorkInfo
          dateCompleted={project.dateCompleted}
          engagement={project.engagement}
          disciplines={project.discipline ?? []}
        />
      </div>

      <div className="border-t border-muted pt-sm lg:flex-1">
        <WorkAbout summary={project.summary ?? ""} />
      </div>

      <div className="mt-auto flex flex-col gap-sm">
        {/* <SectionNav sections={sections} /> */}
        {nextProject ? (
          <div className="hidden border-t border-muted pt-sm lg:block">
            <NextUpCard project={nextProject} />
          </div>
        ) : null}
      </div>
    </aside>
  );
}
