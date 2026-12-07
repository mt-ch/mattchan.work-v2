// React and Next.js
import { useId, type ReactNode } from "react";

/**
 * A section of the Index named by a small muted caption heading, which
 * labels the section for assistive tech.
 *
 * @param props.label - The heading's text.
 * @param props.as - The heading level; `h3` by default.
 * @param props.className - Classes for the section.
 * @param props.children - The section's contents, under the heading.
 * @returns The section.
 */
export function LabelledSection({
  label,
  as: Heading = "h3",
  className,
  children,
}: {
  label: string;
  as?: "h2" | "h3";
  className?: string;
  children: ReactNode;
}) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={className}>
      <Heading id={headingId} className="type-mono-caption text-muted">
        {label}
      </Heading>

      {children}
    </section>
  );
}
