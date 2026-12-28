import { readFileSync } from "node:fs";
const chronology = JSON.parse(readFileSync("content/chronology.json", "utf8"));
import { test, expect } from "@playwright/test";

test("新读者按推荐顺序连读，刷新后保留，直接进入仍按原顺序", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "新读者指南", exact: true }).click();
  await expect(page.locator(".guide-list li")).toHaveCount(5);
  await expect(page.locator(".guide-notes p")).toBeVisible();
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
test("记忆线索、年表和指南直接可读", async ({ page }) => {
  await page.goto("/");
  const board = page.locator(".board").filter({ hasText: "记忆主线" });
  await expect(board.locator("a")).toHaveCount(3);
  for (const link of await board.locator("a").all())
    await expect(link).toBeVisible();
  await page.goto("/#world");
  const events = page.locator(".event p");
  await expect(events).toHaveCount(chronology.length);
  for (const item of await events.all()) await expect(item).toBeVisible();
  await expect(page.locator('#event-found a[href="#read/8"]')).toBeVisible();
  await expect(
    page.locator('#event-photo a[href="#read/8/545"]'),
  ).toBeVisible();
  await page.goto("/#guide");
  await expect(page.locator('.guide-notes a[href="#read/1/44"]')).toBeVisible();
  await expect(page.locator("details")).toHaveCount(0);
});
test("故事卡片统一入口，隐藏异稿仍兼容旧链接", async ({ page }) => {
  await page.goto("/#stories");
  await expect(page.locator('.book a[href="#read/3"]')).toHaveText("阅读正文");
  await expect(
    page.locator(".book .primary").filter({ hasNotText: /^阅读正文$/ }),
  ).toHaveCount(0);
  await expect(page.locator('a[href="#read/5"]')).toHaveCount(0);
  await page.locator('.book a[href="#read/3"]').click();
  await expect(page.locator("article h1")).toHaveText("同路");
  await expect(page.locator('a[href="#read/5"]')).toHaveCount(0);
  await page.goto("/#read/5/2");
  await expect(page.locator("#part2")).toBeVisible();
  await expect(page.locator('.articleNav a[href="#read/3"]')).toBeVisible();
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

test("年表分组、窄屏布局与事件链接", async ({ page }) => {
  await page.goto("/#world/found");
  const entry = page.locator("#event-found");
  await expect(entry).toBeInViewport();
  await expect(entry.locator("h3 a")).toHaveAttribute(
    "aria-current",
    "location",
  );
  await expect(
    page.locator(".epoch h2").filter({ hasText: "2026 年" }),
  ).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const coords = await page
    .locator(".event")
    .evaluateAll((items) =>
      items.slice(0, 2).map((x) => x.getBoundingClientRect().left),
    );
  expect(coords[0] === coords[1]).toBe(page.viewportSize().width <= 760);
  await page.locator("#event-bottle h3 a").click();
  await expect(page).toHaveURL(/#world\/bottle$/);
  await page.reload();
  await expect(page.locator("#event-bottle")).toBeInViewport();
  await page.locator('#event-bottle a[href="#read/4"]').click();
  await expect(page.locator("article h1")).toHaveText("瓶中山");
});
