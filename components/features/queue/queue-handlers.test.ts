// Third-party libraries
import { afterEach, describe, expect, it, vi } from "vitest";

// Local modules
import { queueConfig } from "./config";
import type { QueueControls } from "./queue-core";
import { attachInput } from "./queue-handlers";

/**
 * Mounts a Queue root holding two card links, with input attached.
 *
 * @returns The two links, the focus spy, and helpers to press and release.
 */
function mount() {
  const root = document.createElement("div");
  root.innerHTML =
    '<a href="#" data-card-key="1">a</a><a href="#" data-card-key="2">b</a>';
  document.body.append(root);

  const focus = vi.fn();
  const controls = {
    focus,
    hold: vi.fn(),
    point: vi.fn(),
    moveBy: vi.fn(),
    fling: vi.fn(),
    kick: vi.fn(),
    target: vi.fn(),
  } satisfies QueueControls;
  attachInput(root, controls, () => ({ config: queueConfig, height: 800 }));

  const [first, second] = root.querySelectorAll("a");
  /**
   * Presses a pointer down on a link.
   *
   * @param link - The pressed link.
   * @param pointerType - "mouse" or "touch".
   */
  const press = (link: Element, pointerType: string) => {
    const event = new MouseEvent("pointerdown", { bubbles: true, button: 0 });
    link.dispatchEvent(Object.assign(event, { pointerType }));
  };
  /** Releases the pointer. */
  const release = () => window.dispatchEvent(new MouseEvent("pointerup"));

  return { first, second, focus, press, release };
}

describe("attachInput focus", () => {
  afterEach(() => document.body.replaceChildren());

  it("reports keyboard focus", () => {
    const { first, focus } = mount();
    first.focus();

    expect(focus).toHaveBeenLastCalledWith("1");
  });

  it("ignores focus from a mouse press, also when the window gives it back", () => {
    const { first, focus, press, release } = mount();
    press(first, "mouse");
    first.focus();
    release();

    // Switching tab and back blurs and re-focuses the same link
    first.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    first.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));

    expect(focus).not.toHaveBeenCalledWith("1");
  });

  it("reports a clicked card again once focus has been elsewhere", () => {
    const { first, second, focus, press, release } = mount();
    press(first, "mouse");
    first.focus();
    release();
    second.focus();
    first.focus();

    expect(focus).toHaveBeenLastCalledWith("1");
  });

  it("counts focus during a touch press", () => {
    const { first, focus, press } = mount();
    press(first, "touch");
    first.focus();

    expect(focus).toHaveBeenLastCalledWith("1");
  });
});
