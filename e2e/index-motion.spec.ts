// Third-party libraries
import { expect, test } from "@playwright/test";

// Local modules
import {
  cardToggle,
  landingEasedBack,
  openIndex,
  workFullyShown,
} from "./index-helpers";

test("loading /?index lands on the Index open, without the open motion", async ({
  page,
}) => {
  await page.goto("/?index");

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  expect(await workFullyShown(page)).toBe(true);
});

test("loading /?index lands with the Landing eased back", async ({ page }) => {
  await page.goto("/?index");

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  expect(await landingEasedBack(page)).toBe(true);
});

test("the Landing stays eased back once the Index has opened", async ({
  page,
}) => {
  await page.goto("/");
  await openIndex(page);
  await expect.poll(() => workFullyShown(page)).toBe(true);

  // Still eased back a moment after the opening has settled
  await page.waitForTimeout(300);
  expect(await landingEasedBack(page)).toBe(true);
});

test.describe("under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the Index opens and closes instantly", async ({ page }) => {
    await page.goto("/");
    const index = await openIndex(page);

    expect(await workFullyShown(page)).toBe(true);

    await index.getByRole("button", { name: "Close" }).click();
    await expect(index).toBeHidden({ timeout: 500 });
  });
});

test("going back then forward mid-close ends with the Index open", async ({
  page,
}) => {
  await page.goto("/");
  await openIndex(page);
  await expect.poll(() => workFullyShown(page)).toBe(true);

  await page.goBack();
  await page.goForward();

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  await expect.poll(() => workFullyShown(page)).toBe(true);
  await expect(page).toHaveURL(/\?index$/);
});

test("Esc mid-opening ends with the Index closed", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);
  expect(await workFullyShown(page)).toBe(false);

  await page.keyboard.press("Escape");

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(page.getByRole("button", { name: "Expand" })).toBeFocused();
});

test("the toggle mid-closing ends with the Index open", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);
  await expect.poll(() => workFullyShown(page)).toBe(true);

  // Close, then reopen before the close motion ends
  await cardToggle(page).click();
  await expect(cardToggle(page)).toHaveText("Expand");
  await cardToggle(page).click();

  await expect(index).toBeVisible();
  await expect.poll(() => workFullyShown(page)).toBe(true);
  await expect(page).toHaveURL(/\?index$/);
});

test("pressing Esc twice closes the Index, and the card opens it again", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);
  await expect.poll(() => workFullyShown(page)).toBe(true);

  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Expand" }).click();

  await expect(index).toBeVisible();
  await expect.poll(() => workFullyShown(page)).toBe(true);
  await expect(page).toHaveURL(/\?index$/);
});

test("closing after back and forward leaves no extra Landing entry", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);
  await expect.poll(() => workFullyShown(page)).toBe(true);
  await page.goBack();
  await page.goForward();
  await expect.poll(() => workFullyShown(page)).toBe(true);

  await index.getByRole("button", { name: "Close" }).click();
  await expect(index).toBeHidden();

  // Closing went back over the Index entry, so forward reopens it
  await page.goForward();
  await expect(page).toHaveURL(/\?index$/);
  await expect(index).toBeVisible();
});

test("the Queue stays visible behind the Index", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);
  const queue = page.getByRole("heading", { name: /selected work/i });
  await expect.poll(() => workFullyShown(page)).toBe(true);
  expect(await queue.isVisible()).toBe(true);

  await index.getByRole("button", { name: "Close" }).click();
  await expect(index).toBeHidden();
  await expect(queue).toBeVisible();
});
