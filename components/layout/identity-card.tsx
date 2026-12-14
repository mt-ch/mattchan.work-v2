// React and Next.js
import type { CSSProperties, ReactNode, Ref } from "react";

// Shared modules
import { Availability } from "@/components/ui/availability";

// Local modules
import { IdentityHeader } from "./identity-header";

type AvailabilityStatus = { status: string; isAvailable: boolean };

/** The card's toggle: whether the card is expanded, and what a click does. */
export type IdentityCardToggle = {
  expanded: boolean;
  onToggle: () => void;
  /** Whether the toggle takes focus as the page loads, as when it loads expanded. */
  focusOnLoad?: boolean;
};

/**
 * The card's one toggle, reading "Expand" or "Close". Collapsed, it is
 * stretched over the whole card so any click on it expands; expanded, only
 * the button itself closes.
 *
 * @param props.toggle - Whether the card is expanded, the click handler, and whether it takes focus on load.
 * @returns The button.
 */
function ToggleButton({ toggle }: { toggle: IdentityCardToggle }) {
  const { expanded, onToggle, focusOnLoad = false } = toggle;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      // Loading expanded opens a modal Index, so focus starts inside it
      autoFocus={focusOnLoad}
      className={`type-mono-caption pointer-events-auto text-surface underline ${
        expanded ? "" : "after:absolute after:inset-0 after:content-['']"
      }`}
    >
      {expanded ? "Close" : "Expand"}
    </button>
  );
}

/**
 * The card's contact row: availability (or a "Collaborations" heading) over
 * the email link, which sits above the stretched toggle.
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
        className="type-mono-caption pointer-events-cursor relative z-10 self-start text-surface underline"
      >
        {email}
      </a>
    </div>
  );
}

/** Props for {@link IdentityCard}. */
type IdentityCardProps = {
  name: string;
  headline: string;
  email: string;
  availability?: AvailabilityStatus | null;
  toggle?: IdentityCardToggle;
  cardRef?: Ref<HTMLElement>;
  headRef?: Ref<HTMLDivElement>;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * Card naming the site owner, with their headline, availability and contact
 * email: its head. Given a toggle it expands in place into the Index, keeping
 * its head where it is and unfolding `children` below it; collapsed, the
 * whole card is its "Expand" button, with the email link clickable on top.
 *
 * @param props.name - The owner's name.
 * @param props.headline - One or two lines describing what they do.
 * @param props.email - Contact address, shown as a mailto link; the row is hidden when empty.
 * @param props.availability - Status line and whether it lights the green dot; when unset the contact row is headed "Collaborations".
 * @param props.toggle - Whether the card is expanded and what its toggle does; without it the card is static.
 * @param props.cardRef - Ref to the card.
 * @param props.headRef - Ref to the head, the part shown while collapsed.
 * @param props.className - Layout classes for the card.
 * @param props.style - Inline styles for the card.
 * @param props.children - What unfolds below the head when expanded.
 * @returns The identity card.
 */
export function IdentityCard({
  name,
  headline,
  email,
  availability,
  toggle,
  cardRef,
  headRef,
  className = "",
  style,
  children,
}: IdentityCardProps) {
  return (
    <section
      ref={cardRef}
      style={style}
      className={`relative flex flex-col overflow-hidden rounded-sm bg-foreground ${className}`}
    >
      <div ref={headRef} className="flex shrink-0 flex-col">
        <IdentityHeader name={name} headline={headline} as="h1">
          {toggle ? <ToggleButton toggle={toggle} /> : null}
        </IdentityHeader>
        {email ? (
          <ContactRow email={email} availability={availability} />
        ) : null}
      </div>

      {children}
    </section>
  );
}
