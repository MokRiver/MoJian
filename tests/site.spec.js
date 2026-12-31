import { test, expect } from "@playwright/test";
test("首页地图和窄屏布局", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".dial")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(page.locator(".mapbar")).toBeHidden();
  await expect(page.locator(".pan .point").first()).toBeHidden();
  const preview = page.getByRole("button", { name: "展开曲池别院地图" });
  await preview.press("+");
  await preview.press("ArrowRight");
  await expect(page.locator(".pan")).not.toHaveAttribute("style", /transform/);
  await preview.press("Enter");
  await expect(page.locator("#zoomVal")).toHaveText("100%");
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
  await expect(list.locator("h2")).toHaveText([
    "纸上有鱼",
    "画龙",
    "同路",
    "瓶中山",
    "半尺",
    "找到了",
  ]);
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

test("搜索与浏览器后退", async ({ page }) => {
  await page.goto("/#search");
  await page.locator("#searchInput").fill("墨鱼");
  await page.locator("#hits a").first().click();
  await expect(page.locator("article")).toBeVisible();
  await page.goBack();
  await expect(page.locator("#searchInput")).toHaveValue("墨鱼");
});

test("再次选择同一章节仍定位到标题", async ({ page }) => {
  await page.goto("/#read/0/34");
  await expect(page.locator("#part34")).toBeInViewport();
  await page.locator(".topicIndex summary").click();
  await page.locator('.topicIndex a[href="#read/0/34"]').click();
  await expect(page.locator("#part34")).toBeInViewport();
});

test("单篇网络失败仍可查看书架", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "ink.marks",
      JSON.stringify([
        { n: 1, i: 4 },
        { n: 2, i: 5 },
      ]),
    ),
  );
  await page.route("**/articles/1-*.json", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto("/#saved");
  await expect(page.locator("#marked a")).toHaveCount(2);
  await expect(page.locator("#marked p").first()).toContainText("摘要暂不可用");
  await page.locator("#marked a").last().click();
  await expect(page.locator("#part5")).toBeInViewport();
});

test("正文直达不请求地形图，回到首页后加载地图", async ({ page }) => {
  const requested = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".svg")) requested.push(r.url());
  });
  await page.goto("/#read/3");
  await expect(page.locator("article")).toBeVisible();
  expect(requested).toHaveLength(0);
  await page.locator(".logo").click();
  await expect(page.locator(".pan svg.terrain")).toBeVisible();
  expect(requested).toHaveLength(1);
  const ring = page.locator(".bezel");
  const frame = await ring.boundingBox();
  await page.locator(".dial").click();
  await page.locator('[data-zoom="+"]').click();
  await expect(page.locator(".pan")).toHaveAttribute("style", /scale\(1\.25\)/);
  await page.locator("#mapMode").click();
  await expect(ring).toBeVisible();
  const after = await ring.boundingBox();
  expect(after.width).toBe(frame.width);
  await expect(page.locator(".pan")).not.toHaveAttribute("style", /transform/);
});

test("人物短链接、方向键切换和旧书签兼容", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ink.marks", JSON.stringify([{ n: 0, i: 34 }]));
    localStorage.setItem(
      "ink.recent",
      JSON.stringify([{ n: 1, i: 44, p: 60 }]),
    );
  });
  await page.goto("/#character/mohe");
  await expect(page.locator(".character-title")).toHaveText("墨何");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".character-title")).toHaveText("墨鱼");
  await expect(page).toHaveURL(/#orca$/);
  await page.goto("/#saved");
  await expect(page.locator("#marked a")).toHaveAttribute("href", "#read/0/34");
  await expect(page.locator(".resume a")).toHaveAttribute("href", "#read/1/44");
  await page.locator("#marked a").click();
  await expect(page.locator("#part34")).toBeInViewport();
});

test("搜索按需取一次索引，翻页返回与新词重置", async ({ page }) => {
  const requests = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".json")) requests.push(r.url());
  });
  await page.goto("/#search");
  const input = page.locator("#searchInput");
  await input.fill("墨鱼");
  await expect(page.locator("#hits a")).toHaveCount(20);
  const next = page.locator('[data-page="1"]');
  const previous = page.locator('[data-page="-1"]');
  await expect(next).toHaveCount(2);
  await expect(previous).toHaveCount(2);
  await next.first().click();
  await expect(page.locator("#hits a").first()).toBeFocused();
  await expect(previous.first()).toBeEnabled();
  await expect(previous.last()).toBeEnabled();
  expect(requests.filter((x) => x.includes("/articles/"))).toHaveLength(0);
  expect(requests.filter((x) => x.includes("/assets/"))).toHaveLength(1);
  const link = page.locator("#hits a").first(),
    href = await link.getAttribute("href");
  await link.click();
  await expect(page.locator("article")).toBeVisible();
  await page.goBack();
  await expect(link).toHaveAttribute("href", href);
  await input.fill("墨何");
  await expect(previous.first()).toBeDisabled();
  await expect(previous.last()).toBeDisabled();
});

test("地点卡片支持键盘打开和退出，地形加载失败仍能阅读", async ({ page }) => {
  await page.route("**/assets/*.svg", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto("/");
  const dial = page.locator(".dial");
  await expect(dial).toHaveAttribute("aria-label", /地点链接仍可用/);
  await dial.press("Enter");
  const marker = page.locator(".pan .studio");
  await marker.focus();
  await marker.press("Enter");
  const card = page.locator("#place-studio");
  await expect(card).toBeVisible();
  await expect(card).toContainText("老宅");
  await page.keyboard.press("Escape");
  await expect(card).not.toBeVisible();
  await expect(marker).toBeFocused();
});

test("圆盘展开后可分层返回并保留视角", async ({ page }) => {
  await page.goto("/");
  const dial = page.locator(".dial"),
    map = page.locator("#mapExplorer");
  await page.locator(".pan svg.terrain").waitFor();
  const box = await dial.boundingBox();
  await dial.click({ position: { x: box.width * 0.45, y: box.height * 0.32 } });
  await expect(map).toBeVisible();
  await map.locator('[data-zoom="+"]').click();
  await map.locator(".route").click();
  await expect(page.locator("#place-courtyard-name")).toHaveText("曲池别院");
  await page.keyboard.press("Escape");
  await expect(page.locator("#place-courtyard")).toBeHidden();
  await expect(map).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(map).toBeHidden();
  await expect(page.locator("#zoomVal")).toHaveText("125%");
  await expect(dial).toBeFocused();
  await expect(page.locator(".mapbar")).toBeHidden();
  await dial.click();
  await expect(page.locator("#zoomVal")).toHaveText("125%");
  await map.locator(".route").click();
  await page.locator('#place-courtyard a[href="#read/2/29"]').click();
  await expect(page.locator("#part29")).toBeInViewport();
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

test("宣纸朱墨默认启用，旧配色可切换并跨刷新保留", async ({ page }) => {
  await page.goto("/#settings");
  const root = page.locator("html");

  await expect(root).toHaveAttribute("data-theme", "ink");
  await expect(page.locator(".logo svg")).toBeVisible();
  for (const mode of ["dark", "light", "ink"]) {
    await page.locator("#theme").click();
    await expect(root).toHaveAttribute("data-theme", mode);
    await page.reload();
    await expect(page.locator('[data-mode="' + mode + '"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
  await page.locator('[data-mode="light"]').click();
  await expect(root).toHaveAttribute("data-theme", "light");
});

test("书架过滤损坏、越界及重复数据并保留有效书签", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "ink.marks",
      JSON.stringify([null, { n: 3, i: 2 }, { n: 3, i: 2 }, { n: 999, i: 1 }]),
    );
    localStorage.setItem("ink.recent", "[".repeat(140000));
    localStorage.setItem("ink.size", "Infinity");
  });
  await page.goto("/#saved");
  await expect(page.locator('#view a[href="#read/3/2"]')).toHaveCount(1);
  await expect(page.locator('#view a[href="#read/999/1"]')).toHaveCount(0);
  await expect(page.locator("html")).toHaveCSS("--fs", "18px");
});
