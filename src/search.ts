import { heading, safe, $, cleanPath } from "./ui.ts";
import { firstBody, isStory, catalog, nameOf, readingIds } from "./catalog.ts";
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
declare const __SEARCH__: string;
type Row = { n: number; position: number; text: string; lower: string };
let page = 0;
const size = 20;
async function buildIndex() {
  const response = await fetch(__SEARCH__, {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error("index");
  const texts: string[][] = await response.json();
  const byChar = new Map<string, Row[]>();
  catalog.forEach(({ id: n, unlisted }) => {
    if (unlisted) return;
    if (texts[n].length !== readingIds(n).length) throw Error("index length");
    texts[n].forEach((text, position) => {
      const row = { n, position, text, lower: text.toLowerCase() };
      for (const char of new Set(row.lower)) {
        let rows = byChar.get(char);
        if (!rows) {
          rows = [];
          byChar.set(char, rows);
        }
        rows.push(row);
      }
    });
  });
  return byChar;
}
let pending: ReturnType<typeof buildIndex> | undefined;
let matches: Row[] = [],
  last = "";
async function results() {
  const seq = ++searchSeq,
    hits = $("#hits")!;
  const q = query.trim().toLowerCase();
  if (q && q !== last) {
    hits.textContent = "正在载入索引…";
    try {
      const index = await (pending ??= buildIndex().catch((err) => {
        pending = undefined;
        throw err;
      }));
      if (seq !== searchSeq || !hits.isConnected) return;
      const lists = Array.from(q, (char) => index.get(char) ?? []);
      const candidates = lists.reduce((a, b) => (a.length < b.length ? a : b));
      matches = candidates.filter((row) => row.lower.includes(q));
      last = q;
    } catch {
      if (seq === searchSeq) hits.textContent = "载入失败，请重新点击搜索。";
      return;
    }
  }
  const num = q ? matches.length : 0,
    pages = Math.ceil(num / size);
  let html = "";
  if (q)
    for (const { n, position, text: t, lower } of matches.slice(
      page * size,
      (page + 1) * size,
    )) {
      const i = readingIds(n)[position],
        at = lower.indexOf(q);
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
    }
  let pager = "";
  if (pages > 1)
    pager =
      '<nav class="tabs" aria-label="搜索分页"><button class="btn" data-page="-1" ' +
      (page === 0 ? "disabled" : "") +
      ">上一页</button><span>第 " +
      (page + 1) +
      " / " +
      pages +
      ' 页</span><button class="btn" data-page="1" ' +
      (page + 1 === pages ? "disabled" : "") +
      ">下一页</button></nav>";

  $("#hits")!.innerHTML =
    '<div class="result sub" role="status">' +
    (q
      ? num
        ? "找到 " + num + " 段相关内容"
        : "没有匹配的段落，试试更短的关键词。"
      : "输入关键词，或选择上方词条。") +
    "</div>" +
    pager + html + pager;
}
document.addEventListener("input", (e) => {
  if (e.target instanceof HTMLInputElement && e.target.id === "searchInput") {
    page = 0;
    query = e.target.value;
    results();
  }
});
document.addEventListener("submit", (e) => {
  if (e.target instanceof HTMLFormElement && e.target.id === "findForm") {
    e.preventDefault();
    page = 0;
    query = document.querySelector<HTMLInputElement>("#searchInput")!.value;
    results();
  }
});
document.addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  let b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.page && !b.disabled) {
    page += Number(b.dataset.page);
    results().then(() => {
      const first = $("#hits a");
      if (!first) return;
      first.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  if (b.dataset.term) {
    page = 0;
    query = b.dataset.term;
    document.querySelector<HTMLInputElement>("#searchInput")!.value = query;
    results();
  }
});

export { searchPage, results };
