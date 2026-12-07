// React and Next.js
import type { Ref } from "react";

// Local modules
import type { IndexMotion } from "./index-phase";
import type { ProjectRow } from "./index-view";
import { LabelledSection } from "./labelled-section";
import { ProjectList } from "./project-list";

/**
 * The Index's Work panel: the Project list under a "Work" heading, filling
 * the columns beside the card and scrolling on its own. Below `lg` it sits
 * under the card. Scroll anchoring is off so rows changing height never jump
 * its scroll.
 *
 * @param props.rows - The Project list rows, in order.
 * @param props.index - Where the Index is in its open and close motion.
 * @param props.panelRef - Ref to the panel, which wipes in as the Index opens.
 * @returns The panel.
 */
export function ProjectPanel({
  rows,
  index,
  panelRef,
}: {
  rows: ProjectRow[];
  index: IndexMotion;
  panelRef?: Ref<HTMLElement>;
}) {
  return (
    <LabelledSection
      label="Work"
      as="h2"
      sectionRef={panelRef}
      headingClassName="flex h-12 items-start p-xs"
      className="flex shrink-0 flex-col rounded-sm bg-foreground [overflow-anchor:none] lg:col-span-8 lg:min-h-0 lg:overflow-y-auto"
    >
      <ProjectList rows={rows} index={index} />
    </LabelledSection>
  );
}
