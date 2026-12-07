"use client";

// Shared modules
import { useExplored } from "@/components/features/queue/queue-explored";

/**
 * Tells the visitor how to move the Queue, and fades out for good once they
 * have. Touch screens get swipe copy. Under reduced motion it disappears
 * without the fade.
 *
 * @param props.className - Classes for placing the hint.
 * @returns The hint.
 */
export function ScrollHint({ className }: { className?: string }) {
  const explored = useExplored();

  return (
    <p
      aria-hidden={explored}
      data-explored={explored}
      className={`flex items-center gap-xs transition-opacity duration-700 data-[explored=true]:opacity-0 motion-reduce:transition-none ${className ?? ""}`}
    >
      <span
        aria-hidden
        className="inline-block h-2 w-3 rounded-[1px] border border-current"
      />
      <span className="pointer-coarse:hidden">Scroll or drag to explore</span>
      <span className="hidden pointer-coarse:inline">Swipe to explore</span>
    </p>
  );
}
