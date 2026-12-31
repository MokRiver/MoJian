import { pref } from "./storage.ts";
import { firstBody, catalog, nameOf, readingIds, docs } from "./catalog.ts";
import { $, btn, cleanPath, safe, plain, heading, section } from "./ui.ts";
import { navigation } from "./routes.ts";
type Position = { n: number; i: number; p?: number };
function loadData(k: "recent" | "marks", def: Position[]): Position[] {
  try {
    const raw = pref(k);
    if (!raw || raw.length > 128 * 1024) return def;
    const arr: Position[] = JSON.parse(raw);
    if (!Array.isArray(arr)) return def;
    const seen = new Set<string>();
    return arr
      .filter(
        (m) =>
          m &&
          Number.isInteger(m.n) &&
          Number.isInteger(m.i) &&
          m.i >= 0 &&
          catalog[m.n]?.parts.includes(m.i) &&
          (k !== "recent" ||
            (m.p !== undefined &&
              Number.isInteger(m.p) &&
              m.p >= 0 &&
              m.p <= 100)),
      )
      .filter(({ n, i }) => {
        const id = k === "recent" ? String(n) : n + "/" + i;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .slice(0, k === "recent" ? catalog.length : 2000)
      .map(({ n, i, p }) => (k === "recent" ? { n, i, p } : { n, i }));
  } catch {
    return def;
  }
}
let marks = loadData("marks", []),
  recent = loadData("recent", []).filter((r) => !catalog[r.n].unlisted),
  toastTimer: number | undefined;
function toast(text: string) {
  clearTimeout(toastTimer);
  $("#msg")!.textContent = text;
  toastTimer = setTimeout(() => ($("#msg")!.textContent = ""), 1800);
}
export function unfinished(id: number) {
  return recent.find(
    (r) => r.n === id && r.i > 0 && r.p != null && r.p > 0 && r.p < 100,
  );
}
function resume(id?: number, label = "继续阅读") {
  const r = id === undefined ? recent[0] : recent.find((r) => r.n === id);
  if (!r || !catalog[r.n].parts.includes(r.i)) return "";
  return (
    '<div class="line resume"><div><small>上次读到　/　' +
    r.p +
    "%</small><strong>" +
    nameOf(r.n) +
    "</strong></div>" +
    btn(cleanPath(r.n, r.i), label) +
    "</div>"
  );
}
function currentPart() {
  let n = +navigation.active.split("/")[1],
    i = firstBody(n);
  for (let el of document.querySelectorAll('article [id^="part"]')) {
    if (el.getBoundingClientRect().bottom > 164) {
      i = +el.id.slice(4);
      break;
    }
    i = +el.id.slice(4);
  }
  return { n, i };
}
function remember() {
  if (!navigation.active.startsWith("read/")) return;
  let { n, i } = currentPart(),
    p = parseInt($("output[aria-label]")?.textContent ?? "0") || 0;
  if (catalog[n].unlisted) return;
  recent = [{ n, i, p }, ...recent.filter((x) => x.n !== n)].slice(
    0,
    catalog.length,
  );
  pref("recent", JSON.stringify(recent));
}
function savedState() {
  if (!navigation.active.startsWith("read/")) return;
  let { n, i } = currentPart(),
    on = marks.some((m) => m.n === n && m.i === i);
  let b = $("#save")!;
  b.textContent = on ? "已标记" : "书签";
  b.setAttribute("aria-pressed", String(on));
  b.title = on ? "移除本段书签" : "标记当前段落";
}
function toggleMark(n: number, i: number) {
  let at = marks.findIndex((m) => m.n === n && m.i === i);
  if (at < 0 && marks.length >= 2000)
    return toast("书签已满，请先移除不需要的书签");
  if (at < 0) marks.unshift({ n, i });
  else marks.splice(at, 1);
  pref("marks", JSON.stringify(marks));
  toast(
    pref("marks") !== JSON.stringify(marks)
      ? "浏览器未允许保存，书签仅在本次打开时有效"
      : at < 0
        ? "已添加段落书签"
        : "已移除书签",
  );
  if (navigation.active === "saved") $("#marked")!.innerHTML = marked();
  else savedState();
}
function marked() {
  return marks.length
    ? marks
        .map(
          ({ n, i }) =>
            '<div class="saved"><a class="row hit" href="#' +
            cleanPath(n, i) +
            '"><span>' +
            nameOf(n) +
            "　/　第 " +
            (readingIds(n).indexOf(i) + 1) +
            " 段</span><p>" +
            (docs[n]
              ? safe(plain(docs[n]![i]).slice(0, 75))
              : "摘要暂不可用，点击重试阅读") +
            '</p></a><button class="btn" data-remove="' +
            n +
            "/" +
            i +
            '">移除</button></div>',
        )
        .join("")
    : '<p class="notice">阅读时点击「书签」，就能在这里找到标记的段落。</p>';
}
function library() {
  return (
    heading("Reading list", "我的书架") +
    section("Bookmarks", "书签") +
    '<div id="marked">' +
    marked() +
    "</div>" +
    section("History", "最近阅读") +
    (recent.length
      ? recent.map((r) => resume(r.n)).join("")
      : '<p class="notice">读过的故事和档案会出现在这里。</p>') +
    '<p class="sub">书签、阅读进度与偏好仅保存在当前浏览器中。</p>'
  );
}
addEventListener("pagehide", remember);

export {
  resume,
  library,
  currentPart,
  toggleMark,
  marks,
  savedState,
  remember,
};
