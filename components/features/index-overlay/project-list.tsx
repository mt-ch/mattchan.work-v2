// Local modules
import type { ProjectRow } from "./index-view";
import { WorkLink } from "./work-link";

/**
 * The Project list: every Project as a text row linking to its Work page.
 *
 * @param props.rows - The rows to show, in order.
 * @returns The list.
 */
export function ProjectList({ rows }: { rows: ProjectRow[] }) {
  return (
    <ul aria-label="Projects" className="flex flex-col">
      {rows.map((row) => (
        <li key={row.key} className="border-b border-muted/30">
          <WorkLink
            slug={row.slug}
            title={row.title}
            year={row.year}
            disciplines={row.disciplineLabel}
          />
        </li>
      ))}
    </ul>
  );
}
