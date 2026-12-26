import { pref } from "./storage.ts";
import { $, heading, safe, btn } from "./ui.ts";
import { catalog } from "./catalog.ts";
let fs = Math.min(26, Math.max(15, Number(pref("size")) || 18)),
  mode = pref("theme") === "light" ? "light" : "dark";
function apply() {
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.setProperty("--fs", fs + "px");
  $("#theme")!.textContent = mode === "dark" ? "浅色" : "深色";
  document
    .querySelectorAll<HTMLButtonElement>("[data-mode]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.mode === mode)),
    );
  document
    .querySelectorAll<HTMLButtonElement>("[data-size]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.size) === fs)),
    );
  document
    .querySelectorAll(".sizeval")
    .forEach((b) => (b.textContent = fs + " px"));
  document
    .querySelectorAll<HTMLButtonElement>("[data-delta]")
    .forEach(
      (b) =>
        (b.disabled =
          (fs === 15 && b.dataset.delta === "-1") ||
          (fs === 26 && b.dataset.delta === "1")),
    );
  progress();
}
function theme(t: string) {
  if (
    document.startViewTransition &&
    !matchMedia("(prefers-reduced-motion:reduce)").matches
  ) {
    document.startViewTransition(() => {
      mode = t;
      pref("theme", t);
      apply();
    });
    return;
  }
  mode = t;
  pref("theme", t);
  apply();
}
$("#theme")!.onclick = () => theme(mode === "dark" ? "light" : "dark");
function size(n: number) {
  let anchor = [...document.querySelectorAll("article p,article h2")].find(
      (p) => p.getBoundingClientRect().bottom > 165,
    ),
    before = anchor?.getBoundingClientRect().top;
  fs = Math.max(15, Math.min(26, n));
  pref("size", fs);
  apply();
  if (anchor && before != null)
    scrollBy(0, anchor.getBoundingClientRect().top - before);
}
function settings() {
  return (
    heading("Settings", "阅读设置") +
    '<div class="settings line"><h2>外观</h2><div class="tabs"><button class="choice" data-mode="light">浅色</button><button class="choice" data-mode="dark">深色</button></div></div>' +
    '<div class="settings line"><h2>正文字号</h2><div class="tabs"><button class="btn" data-delta="-1" aria-label="减小字号">A−</button><output class="sizeval"></output><button class="btn" data-delta="1" aria-label="增大字号">A＋</button><button data-size="18" class="choice">默认</button></div></div>' +
    '<div class="reader"><p>' +
    safe(
      catalog.find((c) => c.sample)?.excerpt ??
        catalog.find((c) => c.category === "stories")?.excerpt ??
        "",
    ) +
    '</p></div><div class="heading"><span class="en">// ABOUT</span><h2>关于墨间</h2></div><p>墨何与墨鱼的《罗小黑战记》同人档案。人物页可用左右方向键切换角色。按 Esc 返回上一级。</p><div class="actions">' +
    btn("home", "返回首页") +
    btn("files", "全部档案") +
    "</div>"
  );
}
function progress() {
  let o = $("output[aria-label]"),
    p = o
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              (scrollY /
                Math.max(
                  1,
                  document.documentElement.scrollHeight - innerHeight,
                )) *
                100,
            ),
          ),
        )
      : 0;
  $("#meter")!.style.width = p + "%";
  if (o) o.textContent = p + "%";
}

export { settings, apply, progress, theme, size, fs };
