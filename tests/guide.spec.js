import { readFileSync } from "node:fs";
const guide = JSON.parse(readFileSync("content/guide.json", "utf8"));
const catalog = JSON.parse(readFileSync("content/catalog.json", "utf8"));
const chronology = JSON.parse(readFileSync("content/chronology.json", "utf8"));
import { test, expect } from "@playwright/test";

test("新读者按推荐顺序连读，刷新后保留，直接进入仍按原顺序", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "新读者指南", exact: true }).click();
  const stories = guide.map(({ slug }) =>
    catalog.find((entry) => entry.slug === slug && !entry.unlisted),
  );
  await expect(page.locator(".guide-list li")).toHaveCount(guide.length);
  await expect(page.locator(".guide-list h2")).toHaveText(
    stories.map((entry) => entry.title),
  );
  await expect(page.locator(".guide-notes p")).toBeVisible();
  await page.getByRole("link", { name: /从这里开始/ }).click();
  await expect(page.locator("article h1")).toHaveText("纸上有鱼");
  await page.reload();
  const dragon = page.getByRole("link", { name: /下一篇 · 画龙/ });
  await expect(dragon).toHaveAttribute("href", "#read/9");
  await dragon.click();
  await expect(page.locator("article h1")).toHaveText("画龙");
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

test("指南可从有效段落续读，跳章后保留连读顺序", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "ink.recent",
      JSON.stringify([
        { n: 9, i: 999999, p: 88 },
        { n: 9, i: 94, p: 27 },
        { n: 3, i: 1, p: 0 },
        { n: 5, i: 2, p: 35 },
        { n: 7, i: 110, p: 100 },
      ]),
    );
  });
  await page.goto("/#guide");
  const list = page.locator(".guide-list");
  await expect(list.getByText(/继续阅读/)).toHaveCount(1);
  await expect(list.getByText("从头阅读")).toHaveAttribute("href", "#read/9");
  await expect(page.locator(".guide-notes")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await list.getByText("继续阅读 · 27%").click();
  await expect(page.locator("#part94")).toBeInViewport();
  await page.locator('.readbar a[href="#toc/9"]').click();
  await page.locator('a.row[href="#read/9/33"]').click();
  await expect(page.locator("#part33")).toBeInViewport();
  await page.locator('.reader .actions a[data-guided][href="#read/3"]').click();
  await expect(page.locator("article h1")).toHaveText("同路");
  await expect(page.locator(".reader .actions a[data-guided]")).toHaveAttribute(
    "href",
    "#read/4",
  );
});

test("年表中的祠前相遇直达原文章节，不自动进入指南模式", async ({ page }) => {
  await page.goto("/#world/hualong");
  const event = page.locator("#event-hualong");
  await expect(event).toBeInViewport();
  await expect(event.locator('a[aria-current="location"]')).toContainText(
    "祠前相遇",
  );
  await event.locator('a[href="#read/9/33"]').click();
  await expect(page.locator("#part33")).toContainText("祠前相遇");
  await expect(page.locator("#part33")).toBeInViewport();
  await expect(page.locator(".reader a[data-guided]")).toHaveCount(0);
  await page.locator("#back").click();
  await expect(event).toBeInViewport();
});
