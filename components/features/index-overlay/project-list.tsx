// React and Next.js
import Link from "next/link";

// Local modules
import type { ProjectRow } from "./index-view";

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
          <Link
            href={`/work/${row.slug}`}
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
