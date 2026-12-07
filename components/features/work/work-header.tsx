// React and Next.js
import Link from "next/link";

/**
 * The Work sidebar header: the Project title, its disciplines, and a BACK
 * link to the Landing.
 *
 * @param props.title - The Project's title.
 * @param props.disciplines - The Project's disciplines, shown joined with " + ".
 * @returns The header.
 */
export function WorkHeader({
  title,
  disciplines,
}: {
  title: string;
  disciplines: string[];
}) {
  return (
    <header className="flex flex-col border-b border-grey-light p-xs">
      <div className="flex items-start justify-between gap-x-md">
        <h1 className="type-mono-caption text-surface">{title}</h1>
        <Link href="/" className="type-mono-caption text-surface underline">
          BACK
        </Link>
      </div>
      {disciplines.length > 0 ? (
        <p className="type-mono-caption text-muted">
          {disciplines.join(" + ")}
        </p>
      ) : null}
    </header>
  );
}
