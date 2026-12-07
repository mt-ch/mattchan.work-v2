/** IANA timezone the owner's local time is shown in. */
export const OWNER_TIME_ZONE = "Europe/London";

/** Where the owner is based, shown top-middle on the Landing overlay. */
export const OWNER_LOCATION = "London, UK";

/**
 * Formats a moment as the owner's local time, e.g. `14:55:35 BST`.
 *
 * @param date - The moment to format.
 * @param timeZone - IANA timezone to format in.
 * @returns The time and zone abbreviation on one line.
 */
export function formatLocalTime(
  date: Date,
  timeZone: string = OWNER_TIME_ZONE,
): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  }).formatToParts(date);

  // Pick the pieces by type so the order doesn't depend on locale output
  const part = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "";

  return `${part("hour")}:${part("minute")}:${part("second")} ${part("timeZoneName")}`;
}
