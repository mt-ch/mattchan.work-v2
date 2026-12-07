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

test("a discipline filters the Project list and clicking it again clears it", async ({
  page,
}) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  const filters = index
    .getByRole("list", { name: "Disciplines" })
    .getByRole("button");
  const rows = index.getByRole("list", { name: "Projects" }).getByRole("link");
  await expect(index).toBeVisible();
  test.skip((await filters.count()) === 0, "Needs Projects in Sanity");

  const total = await rows.count();
  const discipline = filters.first();
  const name = (await discipline.textContent()) ?? "";
  await discipline.click();

  await expect(discipline).toHaveAttribute("aria-pressed", "true");
  for (const row of await rows.all()) await expect(row).toContainText(name);

  await discipline.click();

  await expect(discipline).toHaveAttribute("aria-pressed", "false");
  await expect(rows).toHaveCount(total);
});
