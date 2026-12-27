import { test, expect } from "@playwright/test";

test("新读者按推荐顺序连读，刷新后保留，直接进入仍按原顺序", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "新读者指南", exact: true }).click();
  await expect(page.locator(".guide-list li")).toHaveCount(5);
  await expect(page.locator("details p")).toBeHidden();
  await page.getByRole("link", { name: /从这里开始/ }).click();
  await expect(page.locator("article h1")).toHaveText("纸上有鱼");
  await page.reload();
  const next = page.getByRole("link", { name: /下一篇 · 同路/ });
  await expect(next).toHaveAttribute("href", "#read/3");
  await next.click();
  await expect(page.locator("article h1")).toHaveText("同路");
  await expect(
    page.getByRole("link", { name: /下一篇 · 瓶中山/ }),
  ).toBeVisible();
  await page.goto("/#stories");
  await expect(page.locator("h1")).toHaveText("故事集");
  await page.goto("/#read/7");
  await expect(page.getByRole("link", { name: /接着读/ })).toBeVisible();
});
test("记忆线索和年表可按需展开", async ({ page }) => {
  await page.goto("/");
  const memory = page.locator(".board details");
  await expect(memory.locator("a").first()).toBeHidden();
  await memory.locator("summary").click();
  await expect(memory.locator("a").first()).toBeVisible();
  await page.goto("/#world");
  const last = page.locator(".event").last();
  await expect(last.locator("p")).toBeHidden();
  await last.locator("summary").click();
  await expect(last.locator('a[href="#read/8"]')).toBeVisible();
  await last.locator("summary").click();
  await expect(last.locator("p")).toBeHidden();
});

test("多章故事跳章保留推荐路径，短篇不显示空目录", async ({ page }) => {
  await page.goto("/#guide");
  await page.locator('.guide-list a[href="#read/8"]').click();
  await expect(page.locator("article h1")).toHaveText("找到了");
  await page.locator(".topicIndex summary").click();
  await expect(page.locator(".topicIndex a")).toHaveCount(8);
  await page.locator(".topicIndex a").filter({ hasText: "轮到你找我" }).click();
  await expect(page.locator("#part373")).toBeInViewport();
  await page.locator('.readbar a[href="#toc/8"]').click();
  await expect(page.locator(".row")).toHaveCount(8);
  await page.locator(".row").filter({ hasText: "两把椅子" }).click();
  await expect(page.locator("#part523")).toBeInViewport();
  await expect(page.getByRole("link", { name: /读完了/ })).toBeVisible();
  await page.goto("/#read/7");
  await expect(page.locator("article h1")).toHaveText("纸上有鱼");
  await expect(
    page.locator('.topicIndex,.readbar a[href="#toc/7"]'),
  ).toHaveCount(0);
});
