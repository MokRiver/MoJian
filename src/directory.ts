import {
  primaryStories,
  hasIndex,
  count,
  catalog,
  titles,
  version,
  allStories,
  editions,
} from "./catalog.ts";
import { safe, btn, heading, section, row } from "./ui.ts";
import { categories, notice, sections, groups } from "./home.ts";
import { resume } from "./library.ts";
function stories() {
  return (
    '<div class="shelf">' +
    primaryStories
      .map(
        (n, k) =>
          '<div class="book"><div class="line"><span class="en">// STORY ' +
          String(primaryStories.length - k).padStart(2, "0") +
          "</span><small>" +
          count(n) +
          "　│　约 " +
          Math.ceil(catalog[n].words / 450) +
          " 分钟</small></div><h2>" +
          titles[n] +
          "</h2><p>" +
          safe(catalog[n].excerpt) +
          '</p><div class="actions">' +
          btn("read/" + n, "阅读" + version(n) + "　↗", "primary") +
          (hasIndex(n)
            ? btn("toc/" + n, "目录 · " + catalog[n].chapters + " 章")
            : "") +
          editions(n)
            .map((c) => c.id)
            .map((i) => btn("read/" + i, "阅读" + version(i)))
            .join("") +
          "</div></div>",
      )
      .join("") +
    "</div>"
  );
}

function filesPage() {
  return (
    heading("Library", "分类目录", btn("guide", "新读者指南 ↗")) +
    categories() +
    notice() +
    sections
      .map(
        ([k, t, en]) =>
          section(en, t) +
          groups(k)
            .map(
              (c, i) =>
                row("read/" + c.id, i + 1, c.title, count(c.id)) +
                editions(c.id)
                  .map((v) => btn("read/" + v.id, v.title + " / " + v.version))
                  .join(""),
            )
            .join(""),
      )
      .join("")
  );
}

function storiesPage() {
  return (
    heading(
      "Stories",
      "故事集",
      "<small>" +
        primaryStories.length +
        " 篇故事 / " +
        allStories.length +
        " 份稿件</small>",
    ) +
    stories() +
    section("Reading history", "继续阅读") +
    (allStories.map((n) => resume(n)).join("") ||
      '<p class="sub">打开一篇故事，下次可以从上次读到的位置继续。</p>')
  );
}

export { filesPage, storiesPage };
