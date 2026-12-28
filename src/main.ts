declare global {
  interface Window {
    inkObserver?: ResizeObserver;
  }
}
import { home, updates, directory } from "./home.ts";
import { people } from "./characters.ts";
import { reader, toc } from "./reader.ts";
import { timeline } from "./timeline.ts";
import { searchPage, results } from "./search.ts";
import {
  library,
  currentPart,
  toggleMark,
  marks,
  savedState,
  remember,
} from "./library.ts";
import { filesPage, storiesPage } from "./directory.ts";
import { settings, apply, progress, theme, size, fs } from "./settings.ts";
import {
  valid,
  navigation,
  adjacentCharacter,
  resolveRoute,
} from "./routes.ts";
import { docs, loadDoc, nameOf, storyRoot } from "./catalog.ts";
import { view, btn, $, bottom } from "./ui.ts";
import { guide } from "./guide.ts";
import { glossary, wireTerms } from "./glossary.ts";
import { wireMap } from "./map.ts";
const pages: Record<string, (id: string) => string> = {
  home,
  updates,
  glossary,
  guide,
  read: (id) => reader(Number(id)),
  toc: (id) => toc(Number(id)),
  world: timeline,
  search: searchPage,
  saved: library,
  group: directory,
  files: filesPage,
  stories: storiesPage,
  settings,
};
let requestSeq = 0,
  pending: number | undefined,
  positions: Record<string, number> = {},
  rememberTimer: number | undefined;
const nav = [
  ["home", "首页", "HOME"],
  ["people", "人物", "PEOPLE"],
  ["stories", "故事", "STORIES"],
  ["world", "年表", "TIMELINE"],
  ["files", "档案", "FILES"],
];
document.addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  let b = e.target.closest("button");
  if (!b) return;
  if (b.id === "reload") location.reload();
  if (b.id === "save") {
    let { n, i } = currentPart();
    toggleMark(n, i);
  }
  if (b.dataset.remove)
    toggleMark(
      ...(b.dataset.remove.split("/").map(Number) as [number, number]),
    );
  if (b.dataset.top) scrollTo(0, 0);
});
async function draw(restore: boolean) {
  const seq = ++requestSeq,
    route = valid(location.hash.slice(1));
  const { key, id, part, person, doc, tab } = resolveRoute(route);
  const ids = doc
    ? [doc.id]
    : key === "saved"
      ? [...new Set<number>(marks.map((m) => m.n))]
      : [];
  if (ids.some((n) => !docs[n])) {
    navigation.previous = navigation.active || navigation.previous;
    navigation.active = "";
    view.className = "";
    view.textContent = "载入中…";
    try {
      if (key === "saved") await Promise.allSettled(ids.map(loadDoc));
      else await Promise.all(ids.map(loadDoc));
    } catch {
      if (seq === requestSeq)
        view.innerHTML =
          '<p class="notice">内容暂时无法加载，请稍后刷新。</p><button class="btn" id="reload">刷新</button>' +
          btn("home", "首页");
      return;
    }
    if (seq !== requestSeq || route !== valid(location.hash.slice(1))) return;
  }

  navigation.previous = navigation.active || navigation.previous;
  navigation.active = route;
  $("nav")!.innerHTML = nav
    .map(
      ([k, s, en]) =>
        '<a class="nav" href="#' +
        k +
        '" ' +
        (k === tab ? 'aria-current="page"' : "") +
        '><span class="en">' +
        en +
        "</span>" +
        s +
        "</a>",
    )
    .join("");
  view.dataset.page = key;
  document.querySelectorAll<HTMLAnchorElement>(".tools a").forEach((a) => {
    a.classList.toggle("active", a.hash === "#" + key);
    if (a.hash === "#" + key) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  view.className = "";
  void view.offsetWidth;
  const text = person ? people(person.id) : pages[key](id);
  view.innerHTML =
    person || ["home", "read"].includes(key)
      ? text
      : '<div class="list">' + text + "</div>";
  if (key !== "home") window.inkObserver?.disconnect();
  if (key !== "read") view.insertAdjacentHTML("beforeend", bottom());
  if (key === "home") wireMap();
  if (key === "read") wireTerms();
  if (key === "search") {
    results();
    if (!restore) $("#searchInput")!.focus({ preventScroll: true });
  }
  document.title =
    (key === "read" ? nameOf(Number(id)) : $("h1")!.textContent) + " / 墨间";
  apply();
  if (key !== "search") view.focus({ preventScroll: true });
  let el =
    key === "world" && id ? $("#event-" + id) : part && $("#part" + part);
  scrollTo(
    0,
    restore && positions[route] != null
      ? positions[route]
      : el
        ? el.getBoundingClientRect().top + scrollY - 166
        : 0,
  );
  if (el && navigation.previous === "search") el.classList.add("found");
  progress();
  if (key === "read") {
    savedState();
    remember();
  }
}
history.scrollRestoration = "manual";
let stack: string[] = [];
function change(restore = false) {
  clearTimeout(rememberTimer);
  remember();
  positions[navigation.active] = scrollY;
  clearTimeout(pending);
  if (matchMedia("(prefers-reduced-motion:reduce)").matches)
    return draw(restore);
  view.classList.add("leave");
  pending = setTimeout(() => draw(restore), 195);
}
function go(to: string, guided = false) {
  if (view.classList.contains("leave")) return;
  if (to === navigation.active) {
    const part = to.split("/")[2];
    const anchor = to.startsWith("world/")
      ? $("#event-" + to.slice(6))
      : part && $("#part" + part);
    scrollTo(
      0,
      anchor ? anchor.getBoundingClientRect().top + scrollY - 166 : 0,
    );
    return;
  }
  stack.push(navigation.active);
  // Preserve the guide only within the same story, including its chapter list.
  const { key, id } = resolveRoute(to);
  const keepGuide =
    (key === "read" || key === "toc") &&
    Number.isInteger(history.state?.guided) &&
    storyRoot(Number(id)) === storyRoot(history.state.guided);
  history.pushState(
    guided || keepGuide ? { guided: Number(id) } : {},
    "",
    "#" + to,
  );
  change();
}
function back() {
  if (view.classList.contains("leave")) return;
  if (stack.length) history.back();
  else go($("#back")?.dataset.to || "home");
}
addEventListener("popstate", () => {
  if (stack.at(-1) === valid(location.hash.slice(1))) stack.pop();
  change(true);
});
document.addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  let el = e.target.closest<HTMLElement>("button,a");
  if (!el || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (el instanceof HTMLAnchorElement) {
    e.preventDefault();
    go(valid(el.hash.slice(1)), el.hasAttribute("data-guided"));
  } else if (el.id === "back") back();
  else if (el.dataset.mode) theme(el.dataset.mode);
  else if (el.dataset.delta) size(fs + Number(el.dataset.delta));
  else if (el.dataset.size) size(Number(el.dataset.size));
});
addEventListener("keydown", (e) => {
  if (
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    document.querySelector("dialog[open]")
  )
    return;
  if (e.key === "/" && !(e.target instanceof HTMLInputElement)) {
    e.preventDefault();
    go("search");
    return;
  }
  if (e.key === "Escape" && navigation.active !== "home") back();
  else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    const next = adjacentCharacter(
      navigation.active,
      e.key === "ArrowLeft" ? -1 : 1,
    );
    if (next) go(next);
  }
});
addEventListener(
  "scroll",
  () => {
    progress();
    if (navigation.active.startsWith("read/")) {
      clearTimeout(rememberTimer);
      rememberTimer = setTimeout(() => {
        savedState();
        remember();
      }, 160);
    }
  },
  { passive: true },
);
addEventListener("resize", progress);
draw(false);
