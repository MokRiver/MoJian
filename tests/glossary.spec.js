import { test, expect } from "@playwright/test";
test("随文释义保留原文和阅读位置，能从词典到档案", async ({ page }) => {
  await page.goto("/#read/2");
  const term = page
    .locator("article button.term")
    .filter({ hasText: "灵质空间" });
  await expect(term).toHaveCount(1);
  await term.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("黑白墨迹");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#read\/2$/);
  await term.click();
  await dialog.getByText("世界观词典", { exact: false }).click();
  await expect(page.locator("h1")).toHaveText("世界观词典");
  await page
    .locator(".definition")
    .filter({ has: page.getByRole("heading", { name: "虚化" }) })
    .locator("a")
    .click();
  await expect(page.locator("#part36")).toBeInViewport();
  await expect(page.locator("#part36")).toContainText("虚化");
});
