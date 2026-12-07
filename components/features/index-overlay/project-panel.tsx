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
 * @param props.shown - Whether the Index is on screen, including while it closes.
 * @param props.settled - Whether the open motion has settled with the Index open.
 * @returns The panel.
 */
export function ProjectPanel({
  rows,
  shown,
  settled,
}: {
  rows: ProjectRow[];
  shown: boolean;
  settled: boolean;
}) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-xs rounded-sm bg-surface p-xs lg:col-span-8 lg:min-h-0 lg:overflow-y-auto"
    >
      <h2 id={headingId} className="type-mono-caption text-muted">
        Work
      </h2>

      <ProjectList rows={rows} shown={shown} settled={settled} />
    </section>
  );
}
