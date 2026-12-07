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
    <header className="flex flex-col gap-2xs">
      <div className="flex items-start justify-between gap-sm">
        <h1 className="text-small text-foreground">{title}</h1>
        <Link href="/" className="text-small text-foreground">
          BACK
        </Link>
      </div>
      {disciplines.length > 0 ? (
        <p className="text-small text-muted">{disciplines.join(" + ")}</p>
      ) : null}
    </header>
  );
}
