// Shared modules
import type {
  ProjectBySlugQueryResult,
  ProjectsQueryResult,
} from "@/sanity.types";

// Local modules
import { NextUpCard } from "./next-up-card";
import { ProjectMeta } from "./project-meta";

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
    <aside className="relative col-span-12 flex flex-col gap-4xl lg:sticky lg:top-0 lg:order-2 lg:col-span-4 lg:h-dvh lg:shrink-0 lg:justify-between lg:self-start lg:py-sm">
      <ProjectMeta
        title={project.title ?? ""}
        year={
          project.dateCompleted
            ? new Date(project.dateCompleted).getUTCFullYear()
            : undefined
        }
        discipline={project.discipline ?? []}
        summary={project.summary ?? ""}
      />

      <div className="flex flex-col gap-sm">
        {/* <SectionNav sections={sections} /> */}
        {nextProject ? (
          <div className="hidden lg:block">
            <NextUpCard project={nextProject} />
          </div>
        ) : null}
      </div>
    </aside>
  );
}
