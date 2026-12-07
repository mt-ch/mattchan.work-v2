// Shared modules
import type { AboutQueryResult } from "@/sanity.types";

/**
 * The Landing overlay's bottom-right corner: the owner's social profiles as
 * text links, laid over the Queue. The identity card and the middle row live
 * elsewhere; the bottom-left and top-right corners stay empty, since the
 * Queue's diagonal runs through them. Drags pass through everywhere but the
 * links themselves.
 *
 * @param props.about - The About record, or null when none exists yet.
 * @returns The links, or nothing when no profile is set.
 */
export function LandingOverlay({ about }: { about: AboutQueryResult }) {
  // Profiles left unset are skipped
  const links = [
    { label: "LinkedIn", href: about?.linkedinUrl },
    { label: "GitHub", href: about?.githubUrl },
  ].filter((link) => link.href);
  if (links.length === 0) return null;

  return (
    <ul
      data-landing-caption
      className="type-mono-caption pointer-events-none relative z-10 mt-auto flex justify-end gap-sm text-foreground uppercase mix-blend-difference lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:self-end"
    >
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href ?? undefined}
            target="_blank"
            rel="noreferrer"
            className="pointer-events-auto hover:underline"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
