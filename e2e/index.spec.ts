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

/**
 * Reads how opaque the Project list looks, counting every ancestor up to the
 * dialog, to tell whether the right panel has faded in.
 *
 * @param page - The Playwright page with the Index open.
 * @returns The Project list's effective opacity, from 0 to 1.
 */
async function projectListOpacity(page: Page) {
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

test.describe("under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the Index opens and closes instantly", async ({ page }) => {
    await page.goto("/");
    const index = await openIndex(page);

    expect(await projectListOpacity(page)).toBe(1);

    await index.getByRole("button", { name: "Minimize" }).click();
    await expect(index).toBeHidden({ timeout: 500 });
  });
});

test("going back then forward mid-close ends with the Index open", async ({
  page,
}) => {
  await page.goto("/");
  await openIndex(page);
  await expect.poll(() => projectListOpacity(page)).toBe(1);

  await page.goBack();
  await page.goForward();

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  await expect.poll(() => projectListOpacity(page)).toBe(1);
  await expect(page).toHaveURL(/\?index$/);
});

test("Esc mid-opening ends with the Index closed", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);
  expect(await projectListOpacity(page)).toBeLessThan(1);

  await page.keyboard.press("Escape");

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(page.getByRole("button", { name: "Expand" })).toBeFocused();
});
