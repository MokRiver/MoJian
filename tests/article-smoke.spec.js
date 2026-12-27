import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const catalog = JSON.parse(readFileSync("content/catalog.json", "utf8"));
const requested = process.env.ARTICLE_IDS;
if (requested) test.use({ channel: "chrome" });
const ids =
  requested && requested !== "latest"
    ? requested.split(",").map(Number)
    : [catalog.findLast((c) => c.category === "stories").id];
for (const id of ids) {
  test("故事直达与收藏 " + id, async ({ page }) => {
    const entry = catalog[id];
    const lines = readFileSync("content/" + id + ".txt", "utf8").split("\n");
    const headings = lines.slice(1).filter((line) => line.startsWith("#"));
    const index = lines.findIndex(
      (line, i) => i > 0 && i !== entry.caption && line.trim(),
    );
    expect(index).toBeGreaterThan(0);
    await page.goto("/#read/" + id);
    await expect(page.locator("h1")).toContainText(entry.title);
    await expect(page.locator(".topicIndex a")).toHaveCount(
      headings.length >= 2 ? headings.length : 0,
    );
    const body = lines[index];
    await expect(page.locator("#part" + index)).toHaveText(
      body.startsWith("#")
        ? body.replace(/^#+ /, "")
        : body.replace(/\*\*([^*]+)\*\*/g, "$1"),
    );
    await page.locator("#save").click();
    await page.reload();
    await expect(page.locator("#save")).toHaveAttribute("aria-pressed", "true");
  });
}
