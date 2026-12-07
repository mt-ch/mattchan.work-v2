"use client";

// React and Next.js
import { useState } from "react";

// Local modules
import { filterRows, type IndexView, type ProjectRow } from "./index-view";
import { Preview } from "./preview";
import { ProjectList } from "./project-list";

/**
 * The Index's right panel: the Preview (about 60%) and the Project list
 * (about 40%) either side of an inner divider. Below `lg` only the list shows.
 *
 * @param props.view - The Index's display data.
 * @param props.discipline - The discipline the list is narrowed to, or null for every Project.
 * @returns The panel.
 */
export function ProjectPanel({
  view,
  discipline,
}: {
  view: IndexView;
  discipline: string | null;
}) {
  const [active, setActive] = useState<ProjectRow | null>(null);

  return (
    <div className="rounded-sm bg-surface lg:col-span-8 lg:grid lg:min-h-0 lg:grid-cols-5 lg:divide-x lg:divide-muted/30">
      <div className="lg:col-span-3 lg:flex lg:min-h-0">
        <Preview bio={view.bio} recent={view.recent} active={active} />
      </div>

      <section
        aria-label="Project list"
        className="p-xs lg:col-span-2 lg:min-h-0 lg:overflow-y-auto"
      >
        <ProjectList
          rows={filterRows(view.rows, discipline)}
          onPreview={setActive}
        />
      </section>
    </div>
  );
}
