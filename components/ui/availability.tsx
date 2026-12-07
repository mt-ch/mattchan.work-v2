/**
 * Availability badge: a dot, green when available, beside a status line.
 *
 * @param props.isAvailable - Whether the owner is currently available.
 * @param props.children - The status text.
 * @param props.className - Classes for colour and type; the dot keeps its own colours.
 * @returns The badge.
 */
export function Availability({
  isAvailable,
  children,
  className,
}: {
  isAvailable: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`flex items-center gap-xs ${className ?? ""}`}>
      <span
        aria-hidden
        data-available={isAvailable}
        className="size-2 shrink-0 rounded-full bg-muted data-[available=true]:bg-green-500"
      />
      {children}
    </p>
  );
}
