/**
 * The Work sidebar's About section: the Project summary, growing to fill
 * leftover height on desktop.
 *
 * @param props.summary - A short description of the Project.
 * @returns The About section, or nothing when there is no summary.
 */
export function WorkAbout({ summary }: { summary: string }) {
  if (!summary) return null;

  return (
    <section
      aria-label="About"
      className="flex h-full flex-col gap-md border-b border-grey-light p-xs lg:flex-1"
    >
      <p className="type-mono-caption text-muted">About</p>
      <p className="type-mono-caption text-surface">{summary}</p>
    </section>
  );
}
