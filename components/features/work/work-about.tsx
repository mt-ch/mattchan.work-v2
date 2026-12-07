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
      className="flex h-full flex-col gap-2xs border-t border-muted pt-sm lg:flex-1"
    >
      <p className="text-small text-muted">ABOUT</p>
      <p className="text-small text-foreground">{summary}</p>
    </section>
  );
}
