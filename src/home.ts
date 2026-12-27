import nav from "../content/navigation.json";
import { courtyard } from "./components/courtyard.ts";
import { profilePath } from "./model.ts";
import { featuredCharacter, characterList } from "./components/profile.ts";
import { safe, heading, btn, board, row, section } from "./ui.ts";
import { catalog } from "./catalog.ts";
import releases from "../content/releases.json";
const linkRows = (links: string[][]) =>
  links
    .map(([path, label], index) => row(safe(path), index + 1, safe(label)))
    .join("");
function notice() {
  return (
    '<a class="bulletin" href="#updates"><strong>更新记录</strong><span class="num">V' +
    releases[0][0] +
    "</span><span>" +
    safe(releases[0][2]) +
    "</span><small>查看公告 ↗</small></a>"
  );
}
function updates() {
  return (
    heading("Updates", "更新记录") +
    releases
      .map(
        ([v, date, title, body]) =>
          '<section class="release"><span class="num">V' +
          v +
          "</span><time>" +
          date +
          "</time><h2>" +
          safe(title) +
          "</h2><p>" +
          safe(body) +
          "</p></section>",
      )
      .join("")
  );
}
function home() {
  return (
    '<div class="command"><span class="en">// COURTYARD</span><h1>墨何与墨鱼</h1><div class="hatch"></div>' +
    btn("guide", "新读者指南", "guide-entry") +
    btn("files", "分类目录　↗") +
    "</div>" +
    categories() +
    notice() +
    '<div class="dashboard"><div class="side">' +
    featuredCharacter() +
    board("Characters", "人物档案", characterList()) +
    board(
      "Timeline",
      "共同年表",
      '<div class="summary">约 <strong class="num">2,000</strong> 年</div>' +
        btn("world", "查看年表　→", "primary"),
    ) +
    "</div>" +
    courtyard() +
    '<div class="side">' +
    nav.boards
      .map(({ label, title, links }) =>
        board(
          safe(label),
          safe(title),
          label === "Memory"
            ? '<details class="reveal"><summary>展开线索 · 含剧透</summary>' +
                linkRows(links) +
                "</details>"
            : linkRows(links),
        ),
      )
      .join("") +
    "</div></div>"
  );
}
const sections = [
  ["people", "人物设定", "CHARACTERS", "身份、外貌与能力"],
  ["world", "世界与年表", "WORLD", "世界规则与历史事件"],
  ["stories", "故事集", "FICTION", "往事与日常短篇"],
];
function groups(key: string) {
  return catalog.filter((c) => c.alternateOf == null && c.category === key);
}
function categories() {
  return (
    '<div class="categories">' +
    sections
      .map(
        ([key, title, en, desc], i) =>
          '<a class="category btn" href="#' +
          (key === "stories" ? key : "group/" + key) +
          '"><span class="en">0' +
          (i + 1) +
          " / " +
          en +
          "</span><strong>" +
          title +
          " <b>↗</b></strong><span>" +
          desc +
          " ｜ " +
          groups(key).length +
          (key === "stories" ? " 篇" : " 份") +
          "</span></a>",
      )
      .join("") +
    "</div>"
  );
}
function directory(key: string) {
  const [, title, en] = sections.find((x) => x[0] === key)!;
  return (
    heading(en, title) +
    groups(key)
      .map((c, i) =>
        row(
          c.category === "people" ? profilePath(c) : "read/" + c.id,
          i + 1,
          c.title,
          catalog[c.id].chapters + " 章",
        ),
      )
      .join("") +
    (key === "world"
      ? section("Explore", "按主题查阅") + linkRows(nav.topics)
      : "")
  );
}

export { categories, notice, sections, groups, home, updates, directory };
