// Local modules
import type { IndexMotion } from "./index-phase";
import type { ProjectRow } from "./index-view";
import { LabelledSection } from "./labelled-section";
import { ProjectList } from "./project-list";

/**
 * The Index's right panel: the Project list under a "Work" heading, filling
 * the right column and scrolling on its own. Below `lg` it sits under the card.
 * Scroll anchoring is off so rows changing height never jump its scroll.
 *
 * @param props.rows - The Project list rows, in order.
 * @param props.index - Where the Index is in its open and close motion.
 * @returns The panel.
 */
export function ProjectPanel({
  rows,
  index,
}: {
  rows: ProjectRow[];
  index: IndexMotion;
}) {
  return (
    <div className="flex flex-col rounded-sm bg-foreground [overflow-anchor:none] lg:col-span-9 lg:min-h-0 lg:overflow-y-auto">
      <div className="h-12 p-xs">
        <h2 className="type-mono-caption text-muted">Work</h2>
      </div>
      <ProjectList rows={rows} index={index} />
    </div>
  );
}
