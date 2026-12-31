import assert from "node:assert/strict";
import fs from "node:fs";
function get(path) {
  const u = new URL(path, "https://example.org/mojian/");
  assert(u.pathname.startsWith("/mojian/"));
  return new Response(fs.readFileSync("docs/" + u.pathname.slice(8)));
}
const html = await get("./index.html").text();
let script = "";
for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!path.startsWith("./assets/")) continue;
  const r = get(path);
  if (path.endsWith(".js")) script = await r.text();
}
assert(script.length);
const catalog = await get("./catalog.json").json();
for (const c of catalog) {
  const { paragraphs } = JSON.parse(
    fs.readFileSync(
      "docs/articles/" +
        c.id +
        "-" +
        (await import("node:crypto"))
          .createHash("sha256")
          .update(
            fs
              .readFileSync("content/" + c.id + ".txt", "utf8")
              .replaceAll("\r", ""),
          )
          .digest("hex") +
        ".json",
    ),
  );
  assert.equal(
    paragraphs.join("\n"),
    fs.readFileSync("content/" + c.id + ".txt", "utf8").replaceAll("\r", ""),
  );
  const sample = paragraphs.join("\n").slice(150, 250);
  if (sample.length === 100) assert(!script.includes(sample));
}

import { JSDOM } from "jsdom";
import { setImmediate as tick } from "node:timers/promises";
const data = (name) =>
  JSON.parse(fs.readFileSync("content/" + name + ".json", "utf8"));
const anchors = data("anchors");
const profiles = data("profiles"),
  releases = data("releases");
const { window } = new JSDOM(html, {
  url: "https://example.org/mojian/",
  runScripts: "outside-only",
});
const { document } = window,
  $ = (s) => document.querySelector(s),
  view = $("#view");
const docs = [];
window.scrollTo = window.scrollBy = () => {};
window.matchMedia = () => ({ matches: true });
window.fetch = async (path) => {
  const response = get(path);
  if (path.startsWith("./assets/")) return response;
  const { id, paragraphs } = await response.clone().json();
  docs[id] = paragraphs;
  return response;
};
window.eval(script);
async function visit(t) {
  window.history.replaceState({}, "", "#" + t);
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  await tick();
  assert.equal(view.dataset.page, t.split("/")[0], t);
}
let seen = new Set(),
  todo = ["home", "files", "search", "settings", "saved", "home"];
while (todo.length) {
  let t = todo.pop();
  if (seen.has(t)) continue;
  seen.add(t);
  const from = window.location.hash.slice(1);
  await visit(t);
  if (t.startsWith("read/") && from) assert.equal($("#back").dataset.to, from);
  if (!view.innerHTML.includes("<h1>") || view.innerHTML.includes("undefined"))
    throw Error(t);
  if (
    t === "updates" &&
    ((view.innerHTML.match(/class="release"/g) || []).length !==
      releases.length ||
      view.innerHTML.includes('href="#read/'))
  )
    throw Error("updates");
  if (t === "home") {
    assert($(".pan svg.terrain"));
    for (const entry of catalog)
      for (const location of entry.locations ?? []) {
        assert(
          document
            .getElementById("place-" + location)
            ?.querySelector(
              'a[href="#read/' +
                entry.id +
                '"],a[href^="#read/' +
                entry.id +
                '/"]',
            ),
        );
      }
  }
  if (t === "home" && docs.some(Boolean)) throw Error("eager load");
  if (t.startsWith("read/")) {
    const n = Number(t.split("/")[1]),
      html = view.innerHTML;
    if (
      !html.includes(
        catalog[n].category !== "stories"
          ? "reader reference"
          : "reader fiction",
      ) ||
      html.includes('class="topicIndex"') !==
        (catalog[n].category !== "stories" ||
          docs[n].slice(1).filter((x) => x.startsWith("#")).length >= 2)
    )
      throw Error("reader mode " + t);
    const ids = Array.from(html.matchAll(/id="part([0-9]+)"/g), (m) =>
      Number(m[1]),
    );
    if (
      new Set(ids).size !== ids.length ||
      ids.length !==
        docs[n].length - (catalog[n].category === "stories" ? 1 : 0)
    )
      throw Error("lost paragraphs " + t);
    if (
      profiles[n] &&
      (!profiles[n].flat().every((id, j) => ids[j + 3] === id) ||
        ids
          .filter((i) => docs[n][anchors[n].indexOf(i)].startsWith("#"))
          .join() !== profiles[n].map((g) => g[0]).join())
    )
      throw Error("profile order");
    if (t.split("/").length === 3 && !ids.includes(Number(t.split("/")[2])))
      throw Error("missing anchor");
  }
  if (
    (t === "people" || t === "orca" || t.startsWith("character/")) &&
    (/身高|体重|class="facts"/.test(view.innerHTML) ||
      !view.innerHTML.includes("portrait-note"))
  )
    throw Error("profile summary");
  if (t === "world") {
    const rendered = view.innerHTML;
    const events = data("chronology");
    assert.equal(view.querySelectorAll(".event").length, events.length);
    assert.equal(
      view.querySelectorAll(".epoch").length,
      new Set(events.map((e) => [e.year, e.endYear, !!e.approx].join("/")))
        .size,
    );
    for (const event of events)
      assert(
        view.querySelector(
          "#event-" + event.id + ' a[href="#world/' + event.id + '"]',
        ),
      );
    if (/记忆生物|海洋馆/.test(rendered) || rendered.includes("<h2>未来</h2>"))
      throw Error("world rules leaked into chronology");
  }
  if (t === "read/2" && !view.innerHTML.includes("深海记忆海洋馆"))
    throw Error("world reference missing");

  for (let link of (view.innerHTML + $("nav").innerHTML).matchAll(
    /href="#([^"]+)"/g,
  ))
    todo.push(link[1]);
}

for (const c of catalog) {
  assert.equal(seen.has("read/" + c.id), !c.unlisted);
  if (c.category === "people") {
    const path = c.alias ?? "character/" + c.slug;
    assert(seen.has(path), path);
    await visit(path);
    assert.equal($(".character-title").textContent, c.title);
    assert.equal(
      $('.character-tabs .choice[aria-current="page"]').hash,
      "#" + path,
    );
    assert(seen.has("toc/" + c.id));
  }
}
await visit("read/0");
$("#save").click();
await visit("saved");
assert($('#marked a[href^="#read/0/"]'));
await visit("search");
$("#searchInput").value = "墨鱼";
$("#searchInput").dispatchEvent(new window.Event("input", { bubbles: true }));
await tick();
assert.equal(document.querySelectorAll("#hits a").length, 20);
const firstHit = $("#hits a").hash;
assert.equal(document.querySelectorAll("#hits nav").length, 2);
$('#hits nav:first-of-type [data-page="1"]').click();
await tick();
assert.notEqual($("#hits a").hash, firstHit);
assert.equal(document.activeElement, $("#hits a"));
$('#hits nav:last-of-type [data-page="-1"]').click();
await tick();
assert.equal($("#hits a").hash, firstHit);
while (true) {
  assert(!$('#hits a[href^="#read/5/"]'));
  const next = $('[data-page="1"]');
  if (!next || next.disabled) break;
  next.click();
}
await visit("read/0/34");
let destination;
window.scrollTo = (_, y) => {
  destination = y;
};
$("#part34").getBoundingClientRect = () => ({ top: 800, bottom: 830 });
$('a[href="#read/0/34"]').click();
assert.equal(destination, 634);
await visit("read/3/0");
assert($("#part1"));
await visit("character/mohe");
assert.equal($(".character-title").textContent, "墨何");
await visit("character/moyu");
assert.equal($(".character-title").textContent, "墨鱼");
if (process.env.TEST_PERSON_ID) {
  const id = Number(process.env.TEST_PERSON_ID);
  await visit("stories");
  assert(!view.textContent.includes("测试角色"));
  assert(view.textContent.includes("测试故事"));
  await visit("search");
  $("#searchInput").value = "独立检索标记";
  $("#searchInput").dispatchEvent(new window.Event("input", { bubbles: true }));
  await tick();
  assert.equal($("#hits a").hash, "#read/" + id + "/4");
  await visit("read/" + id + "/4");
  assert.equal($("#part4").textContent, "独立检索标记");
  $("#save").click();
  await visit("saved");
  assert($('#marked a[href="#read/' + id + '/4"]'));
  assert($('.resume a[href="#read/' + id + '/4"]'));
}
window.close();
const offline = new JSDOM(html, {
  url: "https://example.org/mojian/#saved",
  runScripts: "outside-only",
}).window;
offline.matchMedia = () => ({ matches: true });
offline.scrollTo = () => {};
offline.localStorage.setItem(
  "ink.marks",
  JSON.stringify([
    { n: 1, i: 4 },
    { n: 2, i: 5 },
  ]),
);
offline.localStorage.setItem(
  "ink.recent",
  JSON.stringify([{ n: 3, i: 2, p: 50 }]),
);
offline.fetch = async (path) =>
  path.includes("/1-") ? new Response("", { status: 503 }) : get(path);
offline.eval(script);
await tick();
assert.equal(offline.document.querySelectorAll("#marked a").length, 2);
assert(offline.document.querySelector(".resume"));
assert.equal(
  offline.document
    .querySelectorAll("#marked p")[1]
    .textContent.includes("暂不可用"),
  false,
);
offline.close();
console.log("routes", seen.size);
const editions = [...releases].reverse();
let last;
for (const row of editions) {
  const v = row[0];
  assert.match(v, /^(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)$/);
  if (last) {
    const [a, b, c] = last;
    assert(
      [
        [a + 1, 0, 0],
        [a, b + 1, 0],
        [a, b, c + 1],
      ].some((t) => t.join(".") === v),
    );
  } else assert.equal(v, "1.0.0");
  last = v.split(".").map(Number);
}
assert(last);
console.log("Public version", last.join("."));

// Check the built document and the exact bytes scheduled for publication.
const doc = new JSDOM(html).window.document;
const policy = doc.querySelector(
  'meta[http-equiv="Content-Security-Policy"]',
)?.content;
assert.deepEqual(
  policy
    ?.split(";")
    .map((s) => s.trim())
    .sort(),
  [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].sort(),
);
assert.equal(
  doc.querySelector('meta[name="referrer"]')?.content,
  "no-referrer",
);
assert(!doc.querySelector("script:not([src]),iframe,object,embed,base"));
const manifest = JSON.parse(fs.readFileSync(".release-assets.json", "utf8"));
for (const el of doc.querySelectorAll("[src],[href]")) {
  const value = el.getAttribute("src") ?? el.getAttribute("href");
  if (value.startsWith("#")) continue;
  assert(
    value.startsWith("./assets/") && manifest.current.includes(value.slice(2)),
  );
}
const { createHash: digestFactory } = await import("node:crypto");
for (const path of ["index.html", "catalog.json", ...manifest.current]) {
  assert.match(
    path,
    /^(?:index\.html|catalog\.json|(?:assets|articles)\/[a-zA-Z0-9_-]+\.[a-z]+)$/,
  );
  assert.equal(
    digestFactory("sha256")
      .update(fs.readFileSync("docs/" + path))
      .digest("hex"),
    manifest.hashes[path],
    path,
  );
}
