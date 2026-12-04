// Local modules
import type { QueueConfig } from "./config";
import { createDragTracker } from "./queue-drag";
import { pxToCards } from "./queue-input";
import type { QueueControls } from "./queue-core";

/** What input itself holds the drift with. */
type Holds = { pressed: boolean; focused: boolean };

/**
 * Tells keyboard focus from the focus a mouse press causes, which must not
 * outrank the pointer. A pressed card stays discounted until focus moves to
 * another element, so switching tab and back does not turn it into keyboard focus.
 *
 * @param holds - Hold flags; `pressed` is true while a press is down.
 * @returns `down` records a press's pointer type; `ignores` is true for focus events to drop.
 */
function createPressFocus(holds: Holds) {
  let mouse = false;
  let clicked: EventTarget | null = null;

  return {
    down(e: PointerEvent) {
      mouse = e.pointerType !== "touch";
    },
    ignores(e: FocusEvent): boolean {
      if (e.type === "focusout") {
        if (e.relatedTarget) clicked = null;

        return false;
      }
      if (holds.pressed && mouse) clicked = e.target;
      else if (e.target !== clicked) clicked = null;

      return clicked !== null;
    },
  };
}

/**
 * Finds the card an event target sits in.
 *
 * @param target - An event target.
 * @returns The card link element, or null when the target is not inside one.
 */
function cardOf(target: EventTarget | Element | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;

  return target.closest<HTMLElement>("a[data-card-key]");
}

/**
 * Which way an arrow key moves the Queue.
 *
 * @param key - The `KeyboardEvent.key` value.
 * @returns 1 to go forward, -1 to go back, 0 for any other key.
 */
function arrowStep(key: string): number {
  if (key === "ArrowLeft" || key === "ArrowUp") return 1;

  return key === "ArrowRight" || key === "ArrowDown" ? -1 : 0;
}

/**
 * Creates the wheel, key, pointer and focus handlers of the Queue.
 *
 * @param controls - What input does to the Queue's motion.
 * @param holds - Hold flags these handlers set; shared with the drag tracker.
 * @param sync - Tells the Queue to re-read the flags after they change.
 * @param read - Returns the live config and viewport height.
 * @returns The handlers.
 */
function createHandlers(
  controls: QueueControls,
  holds: Holds,
  sync: () => void,
  read: () => { config: QueueConfig; height: number },
) {
  const press = createPressFocus(holds);

  return {
    down: press.down,
    wheel(e: WheelEvent) {
      e.preventDefault();
      const px = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const { config, height } = read();
      controls.kick(pxToCards(-px, config, height));
    },
    key(e: KeyboardEvent) {
      const step = arrowStep(e.key);
      if (step === 0) return;
      e.preventDefault();
      controls.kick(step);
    },
    point(e: PointerEvent) {
      if (e.pointerType !== "touch") {
        controls.point({ x: e.clientX, y: e.clientY });
      }
    },
    leave() {
      controls.point(null);
    },
    focus(e: FocusEvent) {
      if (press.ignores(e)) return;

      holds.focused = e.type === "focusin";
      controls.focus(
        holds.focused ? (cardOf(e.target)?.dataset.cardKey ?? null) : null,
      );
      sync();
    },
  };
}

/**
 * Attaches every Queue input listener to an element and the window.
 *
 * @param el - The element that receives input.
 * @param controls - What input does to the Queue's motion.
 * @param read - Returns the live config and viewport height.
 * @returns A function that removes the listeners.
 */
export function attachInput(
  el: HTMLElement,
  controls: QueueControls,
  read: () => { config: QueueConfig; height: number },
): () => void {
  // Press and focus each hold the drift; it resumes when both let go
  const holds: Holds = { pressed: false, focused: false };
  const sync = () => controls.hold(holds.pressed || holds.focused);
  const drag = createDragTracker(controls, read, (on) => {
    holds.pressed = on;
    sync();
  });
  const handlers = createHandlers(controls, holds, sync, read);

  const listeners: [EventTarget, string, EventListener, unknown?][] = [
    [el, "wheel", handlers.wheel as EventListener, { passive: false }],
    [el, "pointerdown", handlers.down as EventListener],
    [el, "pointerdown", drag.down as EventListener],
    [el, "pointerover", handlers.point as EventListener],
    [el, "pointermove", handlers.point as EventListener],
    [el, "pointerleave", handlers.leave],
    [el, "click", drag.click as EventListener, true],
    [el, "keydown", handlers.key as EventListener],
    [el, "focusin", handlers.focus as EventListener],
    [el, "focusout", handlers.focus as EventListener],
    [window, "pointermove", drag.move as EventListener],
    [window, "pointerup", drag.up],
    [window, "pointercancel", drag.up],
  ];
  for (const [t, type, fn, opts] of listeners) {
    t.addEventListener(type, fn, opts as AddEventListenerOptions);
  }

  return () => {
    for (const [t, type, fn, opts] of listeners) {
      t.removeEventListener(type, fn, opts as AddEventListenerOptions);
    }
  };
}
