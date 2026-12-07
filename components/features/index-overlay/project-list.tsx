// React and Next.js
import Link from "next/link";
import type { FocusEvent } from "react";

// Local modules
import type { ProjectRow } from "./index-view";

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
  onPreview?: (row: ProjectRow | null) => void;
}) {
  /**
   * Clears the Preview when focus leaves the list, not when it moves between rows.
   *
   * @param event - The blur event from the list.
   */
  const handleBlur = (event: FocusEvent<HTMLUListElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) onPreview?.(null);
  };

  return (
    <ul
      aria-label="Projects"
      className="flex flex-col"
      onMouseLeave={() => onPreview?.(null)}
      onBlur={handleBlur}
    >
      {rows.map((row) => (
        <li key={row.key} className="border-b border-muted/30">
          <Link
            href={`/work/${row.slug}`}
            onMouseEnter={() => onPreview?.(row)}
            onFocus={() => onPreview?.(row)}
            className="type-mono-caption flex gap-xs py-xs text-foreground hover:text-muted focus-visible:text-muted"
          >
            <span className="flex-1">{row.title}</span>
            {row.discipline ? (
              <span className="text-muted">{row.discipline}</span>
            ) : null}
            <span className="text-muted">{row.year}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
