import {
  primaryStories,
  count,
  catalog,
  titles,
  version,
  allStories,
} from "./catalog.js";
import { safe, btn, heading, section, row } from "./ui.js";
import { categories, notice, sections, groups } from "./home.js";
import { resume } from "./library.js";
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
          allStories
            .filter((i) => catalog[i].alternateOf === n)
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
    heading("Library", "分类目录") +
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
                catalog
                  .filter((v) => v.alternateOf === c.id)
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
