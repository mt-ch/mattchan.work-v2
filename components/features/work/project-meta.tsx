/**
 * A Project's year and summary. Title and disciplines live on the Header.
 *
 * @param props.year - Year completed; omitted from the output when unset.
 * @param props.summary - A short description of the Project.
 * @returns The details block.
 */
export function ProjectMeta({
  year,
  summary,
}: {
  year?: number;
  summary: string;
}) {
  return (
    <section className="flex flex-col gap-sm">
      {year ? <p className="text-small text-muted">{year}</p> : null}
      <p className="text-small font-light text-foreground">{summary}</p>
    </section>
  );
}
