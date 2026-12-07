// React and Next.js
import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

// Local modules
import { indexMotionConfig } from "./motion-config";

/**
 * Whether a pointer move was the visitor's own, rather than one the browser
 * sends as the page lays out or scrolls under a still pointer.
 *
 * @param event - The pointer move.
 * @returns True when the pointer itself moved.
 */
function movedByVisitor(event: PointerEvent) {
  return event.movementX !== 0 || event.movementY !== 0;
}

/**
 * A Project list row linking to a Project's Work page: the year and title on
 * the left, the disciplines on the right, and the Reel below while the row is
 * open. The whole row, Reel included, is the one link.
 *
 * @param props.slug - Slug of the Project's Work page, at `/work/{slug}`.
 * @param props.title - The Project's title.
 * @param props.year - The year label.
 * @param props.disciplines - The discipline label; left out when empty.
 * @param props.onHover - Called as the pointer moves over the row, but not
 * when the row slides under a still pointer.
 * @param props.onFocus - Called when the row is focused.
 * @param props.children - The Reel, shown while the row is open.
 * @returns The link.
 */
export function WorkLink({
  slug,
  title,
  year,
  disciplines,
  onHover,
  onFocus,
  children,
}: {
  slug: string;
  title: string;
  year: string;
  disciplines: string;
  onHover: () => void;
  onFocus: () => void;
  children?: ReactNode;
}) {
  return (
    <Link
      href={`/work/${slug}`}
      onPointerMove={(event) => {
        if (movedByVisitor(event)) onHover();
      }}
      onFocus={onFocus}
      className="group flex flex-col"
    >
      <span
        className="type-mono-caption flex gap-xs px-xs py-sm text-surface transition-colors group-hover:text-muted group-focus-visible:text-muted"
        style={{
          transitionDuration: `${indexMotionConfig.rows.hoverColourMs}ms`,
        }}
      >
        <span className="text-muted">{year}</span>
        <span className="flex-1">{title}</span>
        {disciplines ? <span>{disciplines}</span> : null}
      </span>

      {children}
    </Link>
  );
}
