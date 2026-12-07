// Shared modules
import { ScrollHint } from "@/components/features/queue/scroll-hint";
import type { AboutQueryResult } from "@/sanity.types";

// Local modules
import { OWNER_LOCATION } from "./local-time-format";
import { LocalTime } from "./local-time";

type About = NonNullable<AboutQueryResult>;

/** Shared look of every Landing overlay caption: above the Queue, letting drags through. */
const CAPTION =
  "type-mono-caption pointer-events-none relative z-10 text-foreground uppercase mix-blend-difference";

/**
 * The owner's social profiles as text links. Profiles left unset are skipped.
 *
 * @param props.about - The About record's profile URLs.
 * @param props.className - Classes for placing the list.
 * @returns The links, or nothing when no profile is set.
 */
function SocialLinks({
  about,
  className,
}: {
  about: Pick<About, "linkedinUrl" | "githubUrl">;
  className?: string;
}) {
  const links = [
    { label: "LinkedIn", href: about.linkedinUrl },
    { label: "GitHub", href: about.githubUrl },
  ].filter((link) => link.href);
  if (links.length === 0) return null;

  return (
    <ul className={`flex gap-sm ${className ?? ""}`}>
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

/**
 * The Landing overlay's edge captions around the Queue (the identity card and
 * the middle row live elsewhere). The Queue's diagonal runs from bottom-left
 * to top-right, so those corners stay empty: location and time sit top-centre,
 * the scroll hint bottom-centre and the socials bottom-right. On mobile
 * location and time sit under the identity card, and the rest at the bottom.
 *
 * @param props.about - The About record, or null when none exists yet.
 * @returns The captions.
 */
export function LandingOverlay({ about }: { about: AboutQueryResult }) {
  return (
    <>
      <p
        className={`${CAPTION} flex gap-xs lg:col-span-4 lg:col-start-5 lg:row-start-1 lg:justify-center`}
      >
        {OWNER_LOCATION}
        <span aria-hidden>·</span>
        <LocalTime className="tabular-nums" />
      </p>

      <div className="mt-auto flex flex-col gap-xs lg:contents">
        <ScrollHint
          className={`${CAPTION} justify-center lg:col-span-4 lg:col-start-5 lg:row-start-2 lg:self-end`}
        />
        <SocialLinks
          about={about ?? { linkedinUrl: null, githubUrl: null }}
          className={`${CAPTION} justify-end lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:self-end`}
        />
      </div>
    </>
  );
}
