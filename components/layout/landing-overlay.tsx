// Shared modules
import { ScrollHint } from "@/components/features/queue/scroll-hint";
import { Availability } from "@/components/ui/availability";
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
 * the middle row live elsewhere). On desktop they sit on the page's 12-column
 * grid: location and time along the top, socials, scroll hint and availability
 * along the bottom. On mobile location and time share a line under the
 * identity card, and the rest stacks at the bottom.
 *
 * @param props.about - The About record, or null when none exists yet.
 * @returns The captions.
 */
export function LandingOverlay({ about }: { about: AboutQueryResult }) {
  const availability = about?.availability;

  return (
    <>
      <div className="flex justify-between lg:contents">
        <p
          className={`${CAPTION} lg:col-span-4 lg:col-start-5 lg:row-start-1 lg:text-center`}
        >
          {OWNER_LOCATION}
        </p>
        <LocalTime
          className={`${CAPTION} tabular-nums lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:text-right`}
        />
      </div>

      <div className="mt-auto flex flex-col gap-xs lg:contents">
        <ScrollHint
          className={`${CAPTION} justify-center lg:col-span-4 lg:col-start-5 lg:row-start-2 lg:self-end`}
        />
        <div className="flex items-end justify-between gap-sm lg:contents">
          <SocialLinks
            about={about ?? { linkedinUrl: null, githubUrl: null }}
            className={`${CAPTION} lg:col-span-4 lg:col-start-1 lg:row-start-2 lg:self-end`}
          />
          {availability?.status ? (
            <div
              className={`${CAPTION} ml-auto lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:self-end`}
            >
              <Availability isAvailable={availability.isAvailable ?? false}>
                {availability.status}
              </Availability>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
