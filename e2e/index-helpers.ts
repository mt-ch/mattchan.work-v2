// Third-party libraries
import { expect, type Page } from "@playwright/test";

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
      .getByRole("region", { name: "Project list", includeHidden: true })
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
