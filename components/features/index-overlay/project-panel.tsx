// React and Next.js
import { useId } from "react";

// Local modules
import type { ProjectRow } from "./index-view";
import { ProjectList } from "./project-list";

/**
 * The Index's right panel: the Project list under a "Work" heading, filling
 * the right column and scrolling on its own. Below `lg` it sits under the card.
 *
 * @param props.rows - The Project list rows, in order.
 * @returns The panel.
 */
export function ProjectPanel({ rows }: { rows: ProjectRow[] }) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-xs rounded-sm bg-surface p-xs lg:col-span-8 lg:min-h-0 lg:overflow-y-auto"
    >
      <h2 id={headingId} className="type-mono-caption text-muted">
        Work
      </h2>

      <ProjectList rows={rows} />
    </section>
  );
}
