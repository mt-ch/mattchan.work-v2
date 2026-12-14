// Third-party libraries
import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Opens the Index from the Landing by clicking the Identity card's toggle.
 *
 * @param page - The Playwright page, already on the Landing.
 * @returns The Index dialog locator.
 */
export async function openIndex(page: Page) {
  await page.getByRole("button", { name: "Expand" }).click();
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();

  return index;
}

/**
 * Finds the Identity card's toggle, which reads "Expand" or "Close".
 *
 * @param page - The Playwright page on the Landing.
 * @returns The toggle locator.
 */
export function cardToggle(page: Page) {
  return page.getByRole("button", { name: /^(Expand|Close)$/ });
}

/**
 * Finds the Identity card itself: the section holding its toggle.
 *
 * @param page - The Playwright page on the Landing.
 * @returns The card locator.
 */
export function identityCard(page: Page) {
  return cardToggle(page).locator("xpath=ancestor::section[1]");
}

/**
 * Reads whether the Project list is fully on screen: it and every ancestor up
 * to the Index are opaque and unclipped, so its entrance has ended.
 *
 * @param page - The Playwright page with the Index open.
 * @returns True once the Project list has fully arrived.
 */
export async function workFullyShown(page: Page) {
  return (
    page
      .getByRole("dialog", { name: "Index" })
      // Hidden too: a fully faded-out panel is also visibility: hidden
      .getByRole("region", { name: "Work", includeHidden: true })
      .evaluate((el) => {
        for (let node: Element | null = el; node; node = node.parentElement) {
          const style = getComputedStyle(node);
          if (Number(style.opacity) !== 1) return false;
          if (style.clipPath !== "none") return false;
          if (node.getAttribute("role") === "dialog") break;
        }
        return true;
      })
  );
}

/**
 * Reads whether the Landing behind the Index is eased back: the Queue dimmed
 * and the Landing overlay's captions faded out.
 *
 * @param page - The Playwright page on the Landing.
 * @returns True while the Queue is dimmed and every caption is hidden.
 */
export async function landingEasedBack(page: Page) {
  return page.evaluate(() => {
    const queue = document.querySelector("[data-queue]");
    const captions = document.querySelectorAll("[data-landing-caption]");
    if (!queue) return false;

    const dimmed = Number(getComputedStyle(queue).opacity) < 1;
    const hidden = Array.from(captions).every((el) => {
      const style = getComputedStyle(el);
      return Number(style.opacity) === 0 || style.visibility === "hidden";
    });
    return dimmed && hidden;
  });
}

/**
 * Finds the Project list rows, and the one row that is open showing its Reel.
 *
 * @param index - The Index dialog locator.
 * @returns Locators for every row and for the open row.
 */
export function projectRows(index: Locator) {
  const rows = index
    .getByRole("list", { name: "Projects" })
    .getByRole("listitem");

  return { rows, open: rows.and(index.locator('[data-open="true"]')) };
}

/**
 * Hovers each row other than the open one until one of them opens.
 *
 * @param index - The Index dialog locator, with a row open.
 * @returns The newly opened row, or null when no other row can open.
 */
export async function hoverAnotherOpenableRow(index: Locator) {
  const { rows } = projectRows(index);

  for (const row of await rows.all()) {
    if ((await row.getAttribute("data-open")) === "true") continue;

    await row.hover();
    const opened = await expect(row)
      .toHaveAttribute("data-open", "true", { timeout: 500 })
      .then(
        () => true,
        () => false,
      );
    if (opened) return row;
  }

  return null;
}
