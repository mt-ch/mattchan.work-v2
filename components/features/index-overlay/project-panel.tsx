// Local modules
import type { IndexMotion } from "./index-phase";
import type { ProjectRow } from "./index-view";
import { LabelledSection } from "./labelled-section";
import { ProjectList } from "./project-list";

/**
 * The Index's right panel: the Project list under a "Work" heading, filling
 * the right column and scrolling on its own. Below `lg` it sits under the card.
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
    <LabelledSection
      label="Work"
      as="h2"
      className="flex flex-col gap-xs rounded-sm bg-surface p-xs lg:col-span-8 lg:min-h-0 lg:overflow-y-auto"
    >
      <ProjectList rows={rows} index={index} />
    </LabelledSection>
  );
}
