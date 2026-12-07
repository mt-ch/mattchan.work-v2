// React and Next.js
import type { ReactNode } from "react";

/**
 * A labelled Info row: muted label on the left, value on the right.
 *
 * @param props.label - The row label shown to visitors.
 * @param props.children - The row value, right-aligned.
 * @returns The row.
 */
function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-sm">
      <span className="text-small text-muted">{label}</span>
      <div className="text-right text-small text-foreground">{children}</div>
    </div>
  );
}

/**
 * Labelled Info rows for the Work sidebar: YEAR and DELIVERABLES.
 *
 * @param props.dateCompleted - ISO date string; the YEAR row is omitted when unset.
 * @param props.disciplines - The Project's disciplines, listed one per line.
 * @returns The Info section, or nothing when there are no rows to show.
 */
export function WorkInfo({
  dateCompleted,
  disciplines,
}: {
  dateCompleted?: string | null;
  disciplines: string[];
}) {
  const year = dateCompleted
    ? new Date(dateCompleted).getUTCFullYear()
    : undefined;

  if (!year && disciplines.length === 0) return null;

  return (
    <section className="flex flex-col gap-2xs">
      {year ? <InfoRow label="YEAR">{year}</InfoRow> : null}
      {disciplines.length > 0 ? (
        <InfoRow label="DELIVERABLES">
          <ul>
            {disciplines.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </InfoRow>
      ) : null}
    </section>
  );
}
