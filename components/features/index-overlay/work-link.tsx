// React and Next.js
import Link from "next/link";

/**
 * A Project list row linking to a Project's Work page: the year and title on
 * the left, the disciplines on the right.
 *
 * @param props.slug - Slug of the Project's Work page, at `/work/{slug}`.
 * @param props.title - The Project's title.
 * @param props.year - The year label.
 * @param props.disciplines - The discipline label; left out when empty.
 * @returns The link.
 */
export function WorkLink({
  slug,
  title,
  year,
  disciplines,
}: {
  slug: string;
  title: string;
  year: string;
  disciplines: string;
}) {
  return (
    <Link
      href={`/work/${slug}`}
      className="type-mono-caption flex gap-xs py-xs text-foreground hover:text-muted focus-visible:text-muted"
    >
      <span className="text-muted">{year}</span>
      <span className="flex-1">{title}</span>
      {disciplines ? <span className="text-muted">{disciplines}</span> : null}
    </Link>
  );
}
