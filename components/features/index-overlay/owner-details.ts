// Shared modules
import { toSiteLinks, type SiteLink } from "@/components/layout/site-links";
import type { AboutQueryResult } from "@/sanity.types";

/** The link labels the expanded Identity card shows, in display order. */
const LINK_ORDER = ["GitHub", "LinkedIn", "Resume"];

/** The owner's details shown in the expanded Identity card. */
export type OwnerDetails = {
  /** The owner's name; empty when unset, as the header always shows. */
  name: string;
  /** One or two lines describing what they do; empty when unset. */
  headline: string;
  /** Availability status and indicator, or null when no status is set. */
  availability: { status: string; isAvailable: boolean } | null;
  /** GitHub, LinkedIn and Résumé links that are set, in that order. */
  links: SiteLink[];
  /** The owner's email, or null when unset. */
  email: string | null;
};

/**
 * Picks the owner's details for the expanded Identity card from About. Below
 * the header, a field that isn't set is left out, never returned empty.
 *
 * @param about - The About record, or null when none exists yet.
 * @returns The owner's details.
 */
export function toOwnerDetails(about: AboutQueryResult): OwnerDetails {
  const status = about?.availability?.status;
  const availability = status
    ? { status, isAvailable: about?.availability?.isAvailable ?? false }
    : null;

  // Email is shown on its own line, so only the profile links go here
  const links = toSiteLinks({
    email: null,
    githubUrl: about?.githubUrl ?? null,
    linkedinUrl: about?.linkedinUrl ?? null,
    resumeUrl: about?.resumeUrl ?? null,
  }).sort((a, b) => LINK_ORDER.indexOf(a.label) - LINK_ORDER.indexOf(b.label));

  return {
    name: about?.name ?? "",
    headline: about?.headline ?? "",
    availability,
    links,
    email: about?.email || null,
  };
}
