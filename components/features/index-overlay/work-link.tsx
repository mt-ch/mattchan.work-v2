// React and Next.js
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * A Project list row linking to a Project's Work page: the year and title on
 * the left, the disciplines on the right, and the Reel below while the row is
 * open. The whole row, Reel included, is the one link.
 *
 * @param props.slug - Slug of the Project's Work page, at `/work/{slug}`.
 * @param props.title - The Project's title.
 * @param props.year - The year label.
 * @param props.disciplines - The discipline label; left out when empty.
 * @param props.onHover - Called when the pointer enters the row.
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
      onPointerEnter={onHover}
      onFocus={onFocus}
      className="group flex flex-col py-xs"
    >
      <span className="type-mono-caption flex gap-xs text-foreground group-hover:text-muted group-focus-visible:text-muted">
        <span className="text-muted">{year}</span>
        <span className="flex-1">{title}</span>
        {disciplines ? <span className="text-muted">{disciplines}</span> : null}
      </span>

      {children}
    </Link>
  );
}
