import { test, expect } from "@playwright/test";
test("首页地图和窄屏布局", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".dial")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.locator('[data-zoom="+"]').click();
  await expect(page.locator("#zoomVal")).not.toHaveText("100%");
});
test("书签在刷新后保留", async ({ page }) => {
  await page.goto("/#read/3");
  await page.locator("#save").click();
  await expect(page.locator("#save")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("#save")).toHaveAttribute("aria-pressed", "true");
  await page.goto("/#saved");
  await expect(page.locator("#marked a")).toHaveCount(1);
});
test("搜索与浏览器后退", async ({ page }) => {
  await page.goto("/#search");
  await page.locator("#searchInput").fill("墨鱼");
  await page.locator("#hits a").first().click();
  await expect(page.locator("article")).toBeVisible();
  await page.goBack();
  await expect(page.locator("#searchInput")).toHaveValue("墨鱼");
});
