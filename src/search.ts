import { heading, safe, $, plain, cleanPath } from "./ui.ts";
import {
  firstBody,
  isStory,
  docs,
  catalog,
  loadDoc,
  nameOf,
  readingIds,
} from "./catalog.ts";
let query = "",
  searchSeq = 0;
function searchPage() {
  return (
    heading("Search", "全文搜索") +
    '<form id="findForm" class="searchbox"><input id="searchInput" type="search" autocomplete="off" maxlength="80" aria-label="搜索人物、设定、故事" placeholder="搜索人物、设定、故事" value="' +
    safe(query) +
    '"><button class="btn primary">搜索</button></form><div class="tabs">' +
    ["小顾", "青瓷瓶", "墨鱼", "灵质空间"]
      .map(
        (s) =>
          '<button class="choice" data-term="' + s + '">' + s + "</button>",
      )
      .join("") +
    '</div><div id="hits"></div>'
  );
}
async function results() {
  let seq = ++searchSeq;
  if (query.trim() && docs.some((x) => !x)) {
    $("#hits")!.textContent = "正在载入全文…";
    try {
      await Promise.all(catalog.map((c) => loadDoc(c.id)));
    } catch {
      if (seq === searchSeq && $("#hits"))
        $("#hits")!.textContent = "载入失败，请稍后刷新重试。";
      return;
    }
    if (seq !== searchSeq || !$("#hits")) return;
  }
  let q = query.trim(),
    html = "",
    num = 0;
  if (q)
    docs.forEach((lines, n) =>
      readingIds(n).forEach((i, position) => {
        const x = lines![i];
        let t = plain(x),
          at = t.toLowerCase().indexOf(q.toLowerCase());
        if (at < 0) return;
        num++;
        let a = Math.max(0, at - 28),
          b = Math.min(t.length, at + q.length + 48);
        html +=
          '<a class="row hit" href="#' +
          cleanPath(n, isStory(n) && !i ? firstBody(n) : i) +
          '"><span>' +
          nameOf(n) +
          "　/　第 " +
          (position + 1) +
          " 段</span><p>" +
          (a ? "…" : "") +
          safe(t.slice(a, at)) +
          "<mark>" +
          safe(t.slice(at, at + q.length)) +
          "</mark>" +
          safe(t.slice(at + q.length, b)) +
          (b < t.length ? "…" : "") +
          "</p></a>";
      }),
    );
  $("#hits")!.innerHTML =
    '<div class="result sub" role="status">' +
    (q
      ? num
        ? "找到 " + num + " 段相关内容"
        : "没有匹配的段落，试试更短的关键词。"
      : "输入关键词，或选择上方词条。") +
    "</div>" +
    html;
}
document.addEventListener("input", (e) => {
  if (e.target instanceof HTMLInputElement && e.target.id === "searchInput") {
    query = e.target.value;
    results();
  }
});
document.addEventListener("submit", (e) => {
  if (e.target instanceof HTMLFormElement && e.target.id === "findForm") {
    e.preventDefault();
    query = document.querySelector<HTMLInputElement>("#searchInput")!.value;
    results();
  }
});
document.addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  let b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.term) {
    query = b.dataset.term;
    document.querySelector<HTMLInputElement>("#searchInput")!.value = query;
    results();
  }
});

export { searchPage, results };
