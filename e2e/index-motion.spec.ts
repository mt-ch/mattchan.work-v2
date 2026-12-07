// Third-party libraries
import { expect, test } from "@playwright/test";

// Local modules
import { openIndex, projectListOpacity } from "./index-helpers";

test("loading /?index lands on the Index open, without the open motion", async ({
  page,
}) => {
  await page.goto("/?index");

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  expect(await projectListOpacity(page)).toBe(1);
});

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

test("pressing Esc twice closes the Index, and the card opens it again", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);
  await expect.poll(() => projectListOpacity(page)).toBe(1);

  // The second Esc has no user activation, so the browser may close the dialog itself
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Expand" }).click();

  await expect(index).toBeVisible();
  await expect.poll(() => projectListOpacity(page)).toBe(1);
  await expect(page).toHaveURL(/\?index$/);
});

test("closing after back and forward leaves no extra Landing entry", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);
  await expect.poll(() => projectListOpacity(page)).toBe(1);
  await page.goBack();
  await page.goForward();
  await expect.poll(() => projectListOpacity(page)).toBe(1);

  await index.getByRole("button", { name: "Minimize" }).click();
  await expect(index).toBeHidden();

  // Closing went back over the Index entry, so forward reopens it
  await page.goForward();
  await expect(page).toHaveURL(/\?index$/);
  await expect(index).toBeVisible();
});

test("the Queue stays hidden until the Index has finished closing", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);
  const queue = page.getByRole("heading", { name: /selected work/i });
  await expect.poll(() => projectListOpacity(page)).toBe(1);

  await index.getByRole("button", { name: "Minimize" }).click();
  await expect(page).not.toHaveURL(/\?index/);

  // Mid-close the Index is still fading out over the Queue
  expect(await projectListOpacity(page)).toBeGreaterThan(0);
  expect(await queue.isVisible()).toBe(false);

  await expect(index).toBeHidden();
  await expect(queue).toBeVisible();
});
