import { chapters, docs, nameOf, count } from "./catalog.js";
const $ = (s) => document.querySelector(s),
  view = $("#view");
const tri = '<div class="tri"><i></i><i></i><i></i></div>';
const btn = (path, label, cl = "") =>
  '<a class="btn ' + cl + '" href="#' + path + '">' + label + "</a>";
const heading = (en, cn, meta = "") =>
  '<div class="line title"><div><span class="en">// ' +
  en +
  "</span><h1>" +
  cn +
  "</h1></div>" +
  meta +
  "</div>";
const row = (path, i, txt, meta = "") =>
  '<a class="row" href="#' +
  path +
  '"><span class="no">No.' +
  String(i).padStart(2, "0") +
  "</span><span>" +
  txt +
  "</span><small>" +
  meta +
  "</small><b>↗</b></a>";
function topicIndex(n) {
  if (n > 2) return "";
  return (
    '<details class="topicIndex"><summary>章节索引 · ' +
    chapters(n).length +
    " 节</summary><div>" +
    chapters(n)
      .map(
        (i, k) =>
          '<a href="#read/' +
          n +
          "/" +
          i +
          '"><span>' +
          String(k + 1).padStart(2, "0") +
          "</span>" +
          safe(chapterName(docs[n][i])) +
          "</a>",
      )
      .join("") +
    "</div></details>"
  );
}
const chapterName = (x) =>
  x.replace(/^#+\s*/, "").replace(/^[一二三四五六七八九十]+　/, "");
function board(en, cn, html) {
  return (
    '<div class="board"><span class="en">// ' +
    en +
    "</span><h2>" +
    cn +
    "</h2>" +
    html +
    "</div>"
  );
}
function list(a) {
  return a.map((i) => row("read/" + i, i + 1, nameOf(i), count(i))).join("");
}
const safe = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const plain = (x) => x.replace(/^#+ */, "").replaceAll("**", "").trim();
const cleanPath = (n, i) => "read/" + n + "/" + i;
function section(en, title, link = "") {
  return (
    '<div class="line section"><div><span class="en">// ' +
    en +
    "</span><h2>" +
    title +
    "</h2></div>" +
    link +
    "</div>"
  );
}
function bottom() {
  return (
    '<footer class="endnav"><span class="en">INK ARCHIVE　 /　 墨间</span><div class="actions">' +
    btn("home", "首页") +
    btn("search", "全文搜索") +
    btn("saved", "我的书架") +
    '<button class="btn" data-top="1">回到顶部 ↑</button></div></footer>'
  );
}

export {
  heading,
  tri,
  safe,
  btn,
  section,
  row,
  board,
  $,
  cleanPath,
  plain,
  view,
  bottom,
  chapterName,
  topicIndex,
};
