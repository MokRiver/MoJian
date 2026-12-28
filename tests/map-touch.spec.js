import { test, expect } from "@playwright/test";

test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
});

async function openMap(page) {
  await page.locator(".dial").tap();
  const map = page.locator("#mapExplorer");
  await expect(map).toBeVisible();
  await map.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  const dial = await map.locator(".dial").boundingBox();
  const header = await map.locator("header").boundingBox();
  const footer = await map.locator("footer").boundingBox();
  expect(dial.y).toBeCloseTo(header.y + header.height, 0);
  expect(dial.y + dial.height).toBeCloseTo(footer.y, 0);
  expect(dial.height).toBeGreaterThan(500);
}

test("地图默认让页面滚动，收起恢复滚动，复位保留探索模式", async ({ page }) => {
  await page.goto("/");
  const dial = page.locator(".dial");
  const toggle = page.locator("#mapMode");
  await expect(toggle).toBeHidden();
  await expect(dial).toHaveCSS("touch-action", "auto");
  await openMap(page);
  await expect(dial).toHaveCSS("touch-action", "none");
  await page.locator('[data-zoom="+"]').tap();
  await toggle.tap();
  await expect(dial).toHaveCSS("touch-action", "auto");
  await expect(page.locator("#zoomVal")).toHaveText("125%");
  await openMap(page);
  await page.locator('[data-zoom="0"]').tap();
  await expect(dial).toHaveCSS("touch-action", "none");
  await expect(page.locator("#zoomVal")).toHaveText("100%");
  await toggle.tap();
  await expect(dial).toHaveCSS("touch-action", "auto");
  await openMap(page);
  await page.locator(".dial .route").tap();
  await expect(page.locator("#place-courtyard-name")).toHaveText("曲池别院");
  await page.locator('#place-courtyard a[href="#read/2/29"]').tap();
  await expect(page.locator("#part29")).toBeInViewport();
});

// Chromium can dispatch a native swipe. WebKit covers touch targets and mode changes above.
test("在地图上滑动时只有当前操作对象移动", async ({ page, browserName }) => {
  test.skip(
    browserName !== "chromium",
    "Native multi-step touch input requires Chromium",
  );
  const session = await page.context().newCDPSession(page);
  for (const explore of [false, true]) {
    await page.goto("/");
    await page.locator(".pan svg.terrain").waitFor();
    if (explore) await openMap(page);
    const dial = page.locator(".dial");
    await dial.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const box = await dial.boundingBox();
    const x = Math.round(box.x + box.width * 0.37),
      y = Math.round(box.y + box.height * 0.65);
    const scroll = () => page.evaluate(() => window.scrollY);
    const pan = () => page.locator(".pan").evaluate((el) => el.style.transform);
    const before = await scroll(),
      transform = await pan();
    const touch = (type, dy) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y: y - dy }],
      });
    await touch("touchStart", 0);
    for (let i = 1; i <= 8; i++) await touch("touchMove", i * 12);
    await touch("touchEnd", 96);
    if (explore) {
      await expect.poll(pan).not.toBe(transform);
      expect(await scroll()).toBe(before);
    } else {
      await expect.poll(scroll).toBeGreaterThan(before + 20);
      expect(await pan()).toBe(transform);
    }
  }
});

test("六个地点可触达，关闭卡片保留缩放，鱼池直达原段落", async ({ page }) => {
  await page.goto("/");
  await openMap(page);
  const buttons = page.locator(".pan button");
  await expect(buttons).toHaveCount(6);
  for (const button of await buttons.all()) {
    await button.tap();
    const dialog = page.locator(".place-card[open]");
    await expect(dialog).toHaveCount(1);
    await expect(dialog.locator("a").first()).toBeVisible();
    await dialog.locator("button").tap();
    await expect(dialog).toHaveCount(0);
  }
  await page.locator('[data-zoom="+"]').tap();
  await page.locator(".dial .route").tap();
  await page.locator(".place-card[open] button").tap();
  await expect(page.locator("#zoomVal")).toHaveText("125%");
  await page.locator('[data-zoom="0"]').tap();
  await page.locator(".pan .pond").tap();
  await page.locator('#place-pond a[href="#read/7/61"]').tap();
  await expect(page.locator("#part61")).toBeInViewport();
});
