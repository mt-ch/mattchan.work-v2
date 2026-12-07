// Third-party libraries
import { expect, test, type Page } from "@playwright/test";

/**
 * Opens the Index from the Landing by clicking the Identity card.
 *
 * @param page - The Playwright page, already on the Landing.
 * @returns The Index dialog locator.
 */
async function openIndex(page: Page) {
  await page.getByRole("button", { name: "Expand" }).click();
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();

  return index;
}

test("clicking the Identity card opens the Index and adds ?index", async ({
  page,
}) => {
  await page.goto("/");
  await openIndex(page);

  await expect(page).toHaveURL(/\?index$/);
});

test("Esc closes the Index and focus goes back to the card", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);

  await page.keyboard.press("Escape");

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(page.getByRole("button", { name: "Expand" })).toBeFocused();
});

test("Minimize closes the Index", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);

  await index.getByRole("button", { name: "Minimize" }).click();

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
});

test("the back button closes the Index", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);

  await page.goBack();

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
});

test("loading /?index opens the Index", async ({ page }) => {
  await page.goto("/?index");

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
});

test("a Project list row goes to its Work page", async ({ page }) => {
  await page.goto("/?index");
  const rows = page
    .getByRole("dialog", { name: "Index" })
    .getByRole("list", { name: "Projects" })
    .getByRole("link");
  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  test.skip((await rows.count()) === 0, "Needs Projects in Sanity");

  const href = await rows.first().getAttribute("href");
  await rows.first().click();

  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test("hovering or focusing a Project list row shows it in the Preview", async ({
  page,
}) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  const preview = index.getByRole("region", { name: "Preview" });
  const rows = index.getByRole("list", { name: "Projects" }).getByRole("link");
  await expect(index).toBeVisible();
  test.skip((await rows.count()) === 0, "Needs Projects in Sanity");

  // Hover swaps the bio for the Project; leaving the list brings it back
  const first = rows.first();
  const title = (await first.locator("span").first().textContent()) ?? "";
  await first.hover();
  await expect(preview.getByRole("article", { name: title })).toBeVisible();

  await index.getByRole("button", { name: "Minimize" }).hover();
  await expect(preview.getByRole("article")).toBeHidden();

  // Focus does the same for keyboard users
  await first.focus();
  await expect(preview.getByRole("article", { name: title })).toBeVisible();
});
