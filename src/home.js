import { safe, heading, btn, board, row, section } from "./ui.js";
import { art, catalog } from "./catalog.js";
import releases from "../content/releases.json";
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
    btn("files", "分类目录　↗") +
    "</div>" +
    categories() +
    notice() +
    '<div class="dashboard"><div class="side"><a class="poster" href="#people"><img src="' +
    art +
    '" alt="墨何着衣设定图"><span class="en">INKWU</span><strong>墨何　↗</strong></a>' +
    board(
      "Characters",
      "人物档案",
      row("people", 1, "墨何", "INKWU") + row("orca", 2, "墨鱼", "INKORCA"),
    ) +
    board(
      "Timeline",
      "共同年表",
      '<div class="summary">约 <strong class="num">2,000</strong> 年</div>' +
        btn("world", "查看年表　→", "primary"),
    ) +
    "</div>" +
    '<div class="atlas"><div class="dial" id="courtyard" tabindex="0" aria-label="庭院地图"><svg class="bezel" viewBox="0 0 700 700" aria-hidden="true"><circle class="ring" cx="350" cy="350" r="328" pathLength="100" stroke-dasharray="19 1 8 1 29 1 12 1 27 1"/><circle class="ring" cx="350" cy="350" r="343" pathLength="360" stroke-dasharray=".22 1.78"/></svg><div class="viewport"><div class="pan">' +
    '<a class="route" href="#read/2/7"><span class="en">Courtyard</span>庭院 ↗</a>' +
    btn("read/0/34", "自然保护区", "point north") +
    btn("read/1/37", "记忆深处", "point east") +
    btn("read/1/32", "深海", "point west") +
    '</div></div></div><div class="mapbar"><button class="btn" data-zoom="-" aria-label="缩小">−</button><output id="zoomVal">100%</output><button class="btn" data-zoom="+" aria-label="放大">＋</button><button class="btn" data-zoom="0">复位</button></div><small class="mouse-help">滚轮缩放，拖动探索周边</small>' +
    '<div class="touch-tools"><button type="button" class="btn" id="mapMode" aria-controls="courtyard">拖动地图</button><small id="mapHint">上下滑动浏览首页</small></div></div>' +
    '<div class="side">' +
    board(
      "World",
      "世界观",
      row("read/2", 1, "世界规则") +
        row("read/0/8", 2, "妖灵会馆") +
        row("read/1/27", 3, "水墨矩阵"),
    ) +
    board(
      "Memory",
      "记忆主线",
      row("read/1/44", 1, "首次幼年化") +
        row("read/2/16", 2, "近一两年") +
        row("read/1/48", 3, "两人的心意"),
    ) +
    "</div></div>"
  );
}
const sections = [
  ["people", "人物设定", "CHARACTERS", "身份、外貌与能力"],
  ["world", "世界与年表", "WORLD", "世界规则与历史事件"],
  ["stories", "故事集", "FICTION", "往事与日常短篇"],
];
function groups(key) {
  return catalog.filter(
    (c) =>
      c.alternateOf == null &&
      (c.category ||
        (c.id < 2 ? "people" : c.id === 2 ? "world" : "stories")) === key,
  );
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
function directory(key) {
  const [, title, en] = sections.find((x) => x[0] === key);
  return (
    heading(en, title) +
    groups(key)
      .map((c, i) =>
        row(
          c.id === 0 ? "people" : c.id === 1 ? "orca" : "read/" + c.id,
          i + 1,
          c.title,
          catalog[c.id].chapters + " 章",
        ),
      )
      .join("") +
    (key === "world"
      ? section("Explore", "按主题查阅") +
        row("read/2/0", 1, "世界规则") +
        row("read/2/7", 2, "灵质空间") +
        row("world", 3, "共同年表") +
        row("read/2/16", 4, "记忆主线")
      : "")
  );
}

export { categories, notice, sections, groups, home, updates, directory };
