// Third-party libraries
import { expect, test } from "@playwright/test";

// Local modules
import {
  cardToggle,
  identityCard,
  openIndex,
  workFullyShown,
} from "./index-helpers";

test("clicking the Identity card opens the Index and adds ?index", async ({
  page,
}) => {
  await page.goto("/");
  await openIndex(page);

  await expect(page).toHaveURL(/\?index$/);
});

test("the Identity card is the same element before and after opening", async ({
  page,
}) => {
  await page.goto("/");
  const before = await identityCard(page).elementHandle();

  const index = await openIndex(page);
  await expect(index.getByRole("button", { name: "Close" })).toBeVisible();
  const after = await identityCard(page).elementHandle();

  expect(await page.evaluate(([a, b]) => a === b, [before, after])).toBe(true);
});

test("expanded, the card keeps its place, width and everything it showed", async ({
  page,
}) => {
  await page.goto("/");
  const card = identityCard(page);
  const collapsed = await card.boundingBox();
  const shown = (await card.innerText()).replace(/expand/i, "").trim();

  await openIndex(page);
  await expect.poll(() => workFullyShown(page)).toBe(true);

  const expanded = await card.boundingBox();
  if (!collapsed || !expanded) throw new Error("Card not laid out");
  expect(expanded.x).toBeCloseTo(collapsed.x, 0);
  expect(expanded.y).toBeCloseTo(collapsed.y, 0);
  expect(expanded.width).toBeCloseTo(collapsed.width, 0);
  expect(expanded.height).toBeGreaterThan(collapsed.height);

  // Name, headline, availability and email all stay, in the same order
  const text = (await card.innerText()).replace(/close/i, "").trim();
  expect(text.startsWith(shown)).toBe(true);
});

test("the toggle reads Expand then Close, and keeps focus", async ({
  page,
}) => {
  await page.goto("/");
  const toggle = cardToggle(page);
  await expect(toggle).toHaveText("Expand");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  await toggle.click();

  await expect(toggle).toHaveText("Close");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toBeFocused();

  await toggle.click();

  await expect(page.getByRole("dialog", { name: "Index" })).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(toggle).toHaveText("Expand");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

test("the rest of the Landing is inert while the Index is open", async ({
  page,
}) => {
  await page.goto("/");
  const queue = page.getByRole("heading", { name: /selected work/i });
  const isInert = () => queue.evaluate((el) => el.closest("[inert]") !== null);
  expect(await isInert()).toBe(false);

  const index = await openIndex(page);
  expect(await isInert()).toBe(true);

  await page.keyboard.press("Escape");
  await expect(index).toBeHidden();
  expect(await isInert()).toBe(false);
});

test("Esc closes the Index and focus stays on the toggle", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);

  await page.keyboard.press("Escape");

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(page.getByRole("button", { name: "Expand" })).toBeFocused();
});

test("the back button closes the Index", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);

  await page.goBack();

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
});

test("loading /?index puts focus on the card's toggle", async ({ page }) => {
  await page.goto("/?index");

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  await expect(cardToggle(page)).toHaveText("Close");
  await expect(cardToggle(page)).toBeFocused();
});
