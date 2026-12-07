// Shared modules
import { LocalTime } from "@/components/layout/local-time";
import type { SiteLink } from "@/components/layout/site-links";

// Local modules
import type { OwnerDetails } from "./owner-details";

/**
 * The availability line: a dot, green when available, beside the status.
 *
 * @param props.status - The status text.
 * @param props.isAvailable - Whether the owner is currently available.
 * @returns The availability line.
 */
function AvailabilityLine({
  status,
  isAvailable,
}: {
  status: string;
  isAvailable: boolean;
}) {
  return (
    <p className="type-mono-caption flex items-center gap-xs text-surface">
      <span
        aria-hidden
        data-available={isAvailable}
        className="size-2 rounded-full bg-muted data-[available=true]:bg-green-500"
      />
      {status}
    </p>
  );
}

/**
 * The owner's profile links as a row of text links opening in a new tab.
 *
 * @param props.links - The links to show.
 * @returns The link list.
 */
function LinkList({ links }: { links: SiteLink[] }) {
  return (
    <ul className="flex flex-wrap gap-xs">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="type-mono-caption text-surface underline"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * The owner's details in the expanded Identity card, in order: Project count,
 * availability, links, local time and email. Fields that aren't set are left
 * out.
 *
 * @param props.projectCount - How many Projects the Index lists.
 * @param props.details - The owner's details from About.
 * @returns The details list.
 */
export function OwnerDetailsList({
  projectCount,
  details,
}: {
  projectCount: number;
  details: OwnerDetails;
}) {
  const { availability, links, email } = details;

  return (
    <div className="flex flex-col gap-xs border-t border-muted/30 p-xs">
      <p className="type-mono-caption text-surface">
        {projectCount} {projectCount === 1 ? "Project" : "Projects"}
      </p>

      {availability ? (
        <AvailabilityLine
          status={availability.status}
          isAvailable={availability.isAvailable}
        />
      ) : null}

      {links.length > 0 ? <LinkList links={links} /> : null}

      <LocalTime className="type-mono-caption text-surface" />

      {email ? (
        <a
          href={`mailto:${email}`}
          className="type-mono-caption self-start text-surface underline"
        >
          {email}
        </a>
      ) : null}
    </div>
  );
}
