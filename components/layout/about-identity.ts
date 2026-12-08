// Shared modules
import type { AboutQueryResult } from "@/sanity.types";

/** What the Identity card shows from the About record. */
export type AboutIdentityFields = {
  name: string;
  headline: string;
  email: string;
  availability: { status: string; isAvailable: boolean } | null;
};

/**
 * Reads what the owner's Identity card shows from the About record.
 *
 * @param about - The About record, or null when none exists yet.
 * @returns The card's name, headline, email and availability, empty when unset.
 */
export function aboutIdentity(about: AboutQueryResult): AboutIdentityFields {
  const status = about?.availability?.status;

  return {
    name: about?.name ?? "",
    headline: about?.headline ?? "",
    email: about?.email ?? "",
    availability: status
      ? { status, isAvailable: about?.availability?.isAvailable ?? false }
      : null,
  };
}
