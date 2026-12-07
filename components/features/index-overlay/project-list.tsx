// React and Next.js
import type { FocusEvent } from "react";

// Local modules
import type { ProjectRow } from "./index-view";
import { WorkLink } from "./work-link";

/**
 * The Project list: every Project as a text row linking to its Work page.
 * Hovering or focusing a row reports it for the Preview; leaving the list
 * reports null.
 *
 * @param props.rows - The rows to show, in order.
 * @param props.onPreview - Called with the hovered or focused row, or null when the pointer or focus leaves the list.
 * @returns The list.
 */
export function ProjectList({
  rows,
  onPreview,
}: {
  rows: ProjectRow[];
  onPreview: (row: ProjectRow | null) => void;
}) {
  /**
   * Clears the Preview when focus leaves the list, not when it moves between rows.
   *
   * @param event - The blur event from the list.
   */
  const handleBlur = (event: FocusEvent<HTMLUListElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) onPreview(null);
  };

  return (
    <ul
      aria-label="Projects"
      className="flex flex-col"
      onMouseLeave={() => onPreview(null)}
      onBlur={handleBlur}
    >
      {rows.map((row) => (
        <li key={row.key} className="border-b border-muted/30">
          <WorkLink
            slug={row.slug}
            title={row.title}
            detail={row.disciplineLabel}
            year={row.year}
            className="py-xs"
            onMouseEnter={() => onPreview(row)}
            onFocus={() => onPreview(row)}
          />
        </li>
      ))}
    </ul>
  );
}
