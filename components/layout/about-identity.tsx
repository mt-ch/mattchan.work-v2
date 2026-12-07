// React and Next.js
import type { Ref } from "react";

// Shared modules
import type { AboutQueryResult } from "@/sanity.types";

// Local modules
import { IdentityCard } from "./identity-card";

/**
 * The sidebar's identity block: the owner's card.
 *
 * @param props.about - The About record, or null when none exists yet.
 * @param props.onExpand - Opens the Index; without it the card is static.
 * @param props.expandRef - Ref to the card's Expand button.
 * @returns The identity card.
 */
export function AboutIdentity({
  about,
  onExpand,
  expandRef,
}: {
  about: AboutQueryResult;
  onExpand?: () => void;
  expandRef?: Ref<HTMLButtonElement>;
}) {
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
      onExpand={onExpand}
      expandRef={expandRef}
    />
  );
}
