import { home, updates, directory } from "./home.js";
import { people } from "./characters.js";
import { reader, toc } from "./reader.js";
import { timeline } from "./timeline.js";
import { searchPage, results } from "./search.js";
import {
  library,
  currentPart,
  toggleMark,
  marks,
  savedState,
  remember,
} from "./library.js";
import { filesPage, storiesPage } from "./directory.js";
import { settings, apply, progress, theme, size, fs } from "./settings.js";
import { valid, navigation } from "./routes.js";
import { docs, loadDoc, nameOf } from "./catalog.js";
import { view, btn, $, bottom } from "./ui.js";
import { wireMap } from "./map.js";
const pages = {
  home,
  updates,
  people: () => people(0),
  orca: () => people(1),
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
  pending,
  positions = {},
  rememberTimer;
const nav = [
  ["home", "首页", "HOME"],
  ["people", "人物", "PEOPLE"],
  ["stories", "故事", "STORIES"],
  ["world", "年表", "TIMELINE"],
  ["files", "档案", "FILES"],
];
document.addEventListener("click", (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  if (b.id === "reload") location.reload();
  if (b.id === "save") {
    let { n, i } = currentPart();
    toggleMark(n, i);
  }
  if (b.dataset.remove) toggleMark(...b.dataset.remove.split("/").map(Number));
  if (b.dataset.top) scrollTo(0, 0);
});
async function draw(restore) {
  const seq = ++requestSeq,
    path = valid(location.hash.slice(1)),
    [screen, index] = path.split("/");
  const ids = ["read", "toc"].includes(screen)
    ? [+index]
    : screen === "world"
      ? [2]
      : screen === "people"
        ? [0]
        : screen === "orca"
          ? [1]
          : screen === "saved"
            ? [...new Set(marks.map((m) => m.n))]
            : [];
  if (ids.some((n) => !docs[n])) {
    navigation.previous = navigation.active || navigation.previous;
    navigation.active = "";
    view.className = "";
    view.textContent = "载入中…";
    try {
      if (screen === "saved") await Promise.allSettled(ids.map(loadDoc));
      else await Promise.all(ids.map(loadDoc));
    } catch {
      if (seq === requestSeq)
        view.innerHTML =
          '<p class="notice">内容暂时无法加载，请稍后刷新。</p><button class="btn" id="reload">刷新</button>' +
          btn("home", "首页");
      return;
    }
    if (seq !== requestSeq || path !== valid(location.hash.slice(1))) return;
  }
  let route = valid(location.hash.slice(1));
  navigation.previous = navigation.active || navigation.previous;
  navigation.active = route;
  let [key, id, part] = route.split("/"),
    n = Number(id),
    tab =
      key === "group"
        ? id
        : key === "orca"
          ? "people"
          : key === "read" || key === "toc"
            ? n < 2
              ? "people"
              : n === 2
                ? "world"
                : "stories"
            : key;
  $("nav").innerHTML = nav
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
  document.querySelectorAll(".tools a").forEach((a) => {
    a.classList.toggle("active", a.hash === "#" + key);
    if (a.hash === "#" + key) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  view.className = "";
  void view.offsetWidth;
  const text = pages[key](id);
  view.innerHTML = ["home", "orca", "people", "read"].includes(key)
    ? text
    : '<div class="list">' + text + "</div>";
  if (key !== "home") window.inkObserver?.disconnect();
  if (key !== "read") view.insertAdjacentHTML("beforeend", bottom());
  if (key === "home") wireMap();
  if (key === "search") {
    results();
    if (!restore) $("#searchInput").focus({ preventScroll: true });
  }
  document.title =
    (key === "read" ? nameOf(n) : $("h1").textContent) + " / 墨间";
  apply();
  if (key !== "search") view.focus({ preventScroll: true });
  let el = part && $("#part" + part);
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
let stack = [];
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
function go(to) {
  if (view.classList.contains("leave")) return;
  if (to === navigation.active) {
    const part = to.split("/")[2];
    const anchor = part && $("#part" + part);
    scrollTo(
      0,
      anchor ? anchor.getBoundingClientRect().top + scrollY - 166 : 0,
    );
    return;
  }
  stack.push(navigation.active);
  history.pushState({}, "", "#" + to);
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
  let el = e.target.closest("button,a");
  if (!el || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (el.tagName === "A") {
    e.preventDefault();
    go(valid(el.hash.slice(1)));
  } else if (el.id === "back") back();
  else if (el.dataset.mode) theme(el.dataset.mode);
  else if (el.dataset.delta) size(fs + Number(el.dataset.delta));
  else if (el.dataset.size) size(Number(el.dataset.size));
});
addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "/" && e.target.tagName !== "INPUT") {
    e.preventDefault();
    go("search");
    return;
  }
  if (e.key === "Escape" && navigation.active !== "home") back();
  else if (
    ["people", "orca"].includes(navigation.active) &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    go(navigation.active === "people" ? "orca" : "people");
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
