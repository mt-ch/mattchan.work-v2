// React and Next.js
import type { ComponentProps } from "react";

// Shared modules
import type { AboutQueryResult } from "@/sanity.types";

// Local modules
import { IdentityCard } from "./identity-card";

/** The card's props that don't come from the About record. */
type CardProps = Omit<
  ComponentProps<typeof IdentityCard>,
  "name" | "headline" | "email" | "availability"
>;

/**
 * The owner's Identity card, filled from the About record.
 *
 * @param props.about - The About record, or null when none exists yet.
 * @param props.card - The card's other props: its toggle, refs, layout and unfolding contents.
 * @returns The identity card.
 */
export function AboutIdentity({
  about,
  ...card
}: { about: AboutQueryResult } & CardProps) {
  const status = about?.availability?.status;

  return (
    <IdentityCard
      name={about?.name ?? ""}
      headline={about?.headline ?? ""}
      email={about?.email ?? ""}
      availability={
        status
          ? { status, isAvailable: about?.availability?.isAvailable ?? false }
          : null
      }
      {...card}
    />
  );
}
