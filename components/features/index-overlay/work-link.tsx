// React and Next.js
import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * A text row linking to a Project's Work page: the title, an optional detail
 * and the year.
 *
 * @param props.slug - Slug of the Project's Work page, at `/work/{slug}`.
 * @param props.title - The Project's title.
 * @param props.detail - Muted text between the title and year; left out when empty.
 * @param props.year - The year label.
 * @param props.className - Classes added to the row, such as its padding.
 * @param props.onMouseEnter - Called when the pointer enters the row.
 * @param props.onFocus - Called when the row gains focus.
 * @returns The link.
 */
export function WorkLink({
  slug,
  title,
  detail,
  year,
  className = "",
  onMouseEnter,
  onFocus,
}: {
  slug: string;
  title: string;
  detail?: string;
  year: string;
  className?: string;
} & Pick<ComponentProps<typeof Link>, "onMouseEnter" | "onFocus">) {
  return (
    <Link
      href={`/work/${slug}`}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      className={`type-mono-caption flex gap-xs text-foreground hover:text-muted focus-visible:text-muted ${className}`}
    >
      <span className="flex-1">{title}</span>
      {detail ? <span className="text-muted">{detail}</span> : null}
      <span className="text-muted">{year}</span>
    </Link>
  );
}
