// Third-party libraries
import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Opens the Index from the Landing by clicking the Identity card.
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
 * Reads how opaque the Project list looks, counting every ancestor up to the
 * dialog, to tell whether the right panel has faded in.
 *
 * @param page - The Playwright page with the Index open.
 * @returns The Project list's effective opacity, from 0 to 1.
 */
export async function projectListOpacity(page: Page) {
  return (
    page
      .getByRole("dialog", { name: "Index" })
      // Hidden too: a fully faded-out panel is also visibility: hidden
      .getByRole("region", { name: "Work", includeHidden: true })
      .evaluate((el) => {
        let opacity = 1;
        for (let node: Element | null = el; node; node = node.parentElement) {
          opacity *= Number(getComputedStyle(node).opacity);
          if (node.tagName === "DIALOG") break;
        }
        return opacity;
      })
  );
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
