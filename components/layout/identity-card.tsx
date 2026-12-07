// React and Next.js
import type { Ref } from "react";

// Shared modules
import { Availability } from "@/components/ui/availability";

// Local modules
import { IdentityHeader } from "./identity-header";

type AvailabilityStatus = { status: string; isAvailable: boolean };

/**
 * The card's "Expand" button, stretched over the whole card so any click on
 * it expands.
 *
 * @param props.onExpand - Called on click.
 * @param props.expandRef - Ref to the button.
 * @returns The button.
 */
function ExpandButton({
  onExpand,
  expandRef,
}: {
  onExpand: () => void;
  expandRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={expandRef}
      type="button"
      onClick={onExpand}
      className="type-mono-caption pointer-events-auto text-surface underline after:absolute after:inset-0 after:content-['']"
    >
      Expand
    </button>
  );
}

/**
 * The card's contact row: availability (or a "Collaborations" heading) over
 * the email link, which sits above the stretched Expand button.
 *
 * @param props.email - Contact address, shown as a mailto link.
 * @param props.availability - Status line and whether it lights the green dot, or null.
 * @returns The contact row.
 */
function ContactRow({
  email,
  availability,
}: {
  email: string;
  availability?: AvailabilityStatus | null;
}) {
  return (
    <div className="flex flex-col border-t border-muted/30 p-xs">
      {availability ? (
        <Availability
          isAvailable={availability.isAvailable}
          className="type-mono-caption text-surface"
        >
          {availability.status}
        </Availability>
      ) : (
        <p className="type-mono-caption text-surface">Collaborations</p>
      )}
      <a
        href={`mailto:${email}`}
        className="type-mono-caption pointer-events-auto relative z-10 self-start text-surface underline"
      >
        {email}
      </a>
    </div>
  );
}

/**
 * Card naming the site owner, with their headline, availability and contact
 * email. When given `onExpand`, the whole card is an "Expand" button; the
 * email link stays clickable on top of it.
 *
 * @param props.name - The owner's name.
 * @param props.headline - One or two lines describing what they do.
 * @param props.email - Contact address, shown as a mailto link; the row is hidden when empty.
 * @param props.availability - Status line and whether it lights the green dot; when unset the contact row is headed "Collaborations".
 * @param props.onExpand - Called when the card is clicked; without it the card is static.
 * @param props.expandRef - Ref to the Expand button, so focus can return to it.
 * @returns The identity card.
 */
export function IdentityCard({
  name,
  headline,
  email,
  availability,
  onExpand,
  expandRef,
}: {
  name: string;
  headline: string;
  email: string;
  availability?: AvailabilityStatus | null;
  onExpand?: () => void;
  expandRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <section className="relative flex flex-col overflow-hidden rounded-sm bg-foreground">
      <IdentityHeader name={name} headline={headline} as="h1">
        {onExpand ? (
          <ExpandButton onExpand={onExpand} expandRef={expandRef} />
        ) : null}
      </IdentityHeader>
      {email ? <ContactRow email={email} availability={availability} /> : null}
    </section>
  );
}
