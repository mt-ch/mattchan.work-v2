/**
 * The Work sidebar's About section: the Project summary, growing to fill
 * leftover height on desktop.
 *
 * @param props.summary - A short description of the Project.
 * @returns The About section.
 */
export function WorkAbout({ summary }: { summary: string }) {
  return (
    <section className="flex h-full flex-col gap-2xs">
      <p className="text-small text-muted">ABOUT</p>
      {summary ? <p className="text-small text-foreground">{summary}</p> : null}
    </section>
  );
}
