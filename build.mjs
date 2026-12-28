import { validateCatalog, readingOrder } from "./src/model.ts";
import { build } from "esbuild";
import path from "node:path";
import fs from "node:fs";
import { createHash } from "node:crypto";
const read = (f) => fs.readFileSync(f, "utf8");
const catalog = JSON.parse(read("content/catalog.json")),
  resources = new Map();
const digest = (s) => createHash("sha256").update(s).digest("hex");
function add(file, data) {
  resources.set(file, data);
}
validateCatalog(catalog);
const places = JSON.parse(read("content/places.json"));
const keys = new Set(places.map((place) => place.id));
if (keys.size !== places.length) throw Error("Duplicate place");
for (const entry of catalog) {
  const ids = entry.locations;
  if (
    ids !== undefined &&
    (entry.category !== "stories" ||
      !Array.isArray(ids) ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !keys.has(id)))
  )
    throw Error("无效或重复的地点 " + entry.title);
}
const profiles = JSON.parse(read("content/profiles.json"));
add("catalog.json", JSON.stringify(catalog));
// Stable paragraph IDs are public. Insert new IDs alongside new lines, never renumber.
const anchors = JSON.parse(read("content/anchors.json"));
const eventIds = new Set();
for (const event of JSON.parse(read("content/chronology.json"))) {
  const { id, year, endYear, order, title, date, summary, links, approx } =
    event;
  if (
    typeof id !== "string" ||
    !/^[a-z][a-z0-9-]*$/.test(id) ||
    eventIds.has(id)
  )
    throw Error("Invalid chronology ID " + id);
  eventIds.add(id);
  if (
    !Number.isSafeInteger(year) ||
    year < 1 ||
    !Number.isSafeInteger(order) ||
    (endYear !== undefined &&
      (!Number.isSafeInteger(endYear) || endYear <= year)) ||
    (approx !== undefined && typeof approx !== "boolean") ||
    ![title, date, summary].every((x) => typeof x === "string" && x.trim()) ||
    !Array.isArray(links)
  )
    throw Error("Invalid chronology entry " + id);
  for (const [route, label] of links) {
    const match = /^read\/(0|[1-9]\d*)(?:\/(0|[1-9]\d*))?$/.exec(route);
    if (
      !match ||
      !catalog[match[1]] ||
      catalog[match[1]].unlisted ||
      (match[2] && !anchors[match[1]].includes(Number(match[2]))) ||
      typeof label !== "string" ||
      !label.trim()
    )
      throw Error("Invalid chronology link " + id);
  }
}
const searchRows = [];
const summaries = catalog.map((entry, i) => {
  const { id, title, version, category } = entry;
  const story = category === "stories";
  const text = read("content/" + i + ".txt").replaceAll("\r", ""),
    lines = text.split("\n");
  if (lines.length < 2 || (story && title !== lines[0]))
    throw Error("Invalid article " + i);
  const parts = anchors[id];
  if (
    !parts ||
    parts.length !== lines.length ||
    new Set(parts).size !== lines.length ||
    parts.some((x) => !Number.isSafeInteger(x) || x < 0 || x > 9999999) ||
    parts[0] !== 0
  )
    throw Error("Invalid paragraph IDs for " + id);
  if (category === "people" && ![0, 1, 2].every((p) => parts.includes(p)))
    throw Error("Incomplete profile " + id);
  if (entry.caption != null && !parts.includes(entry.caption))
    throw Error("Invalid caption " + id);
  const order = readingOrder(parts, profiles[id]);
  const paragraph = new Map(parts.map((part, index) => [part, lines[index]]));
  searchRows.push(
    entry.unlisted
      ? []
      : order.map((part) =>
          paragraph.get(part).replace(/^#+ */, "").replaceAll("**", "").trim(),
        ),
  );
  const portrait = entry.portrait
    ? asset(
        path.extname(entry.portrait).slice(1),
        fs.readFileSync(path.join("src/assets", entry.portrait)),
      )
    : undefined;
  const rev = digest(text);
  add(
    "articles/" + i + "-" + rev + ".json",
    JSON.stringify({ id, title, version, rev, paragraphs: lines }),
  );
  return {
    ...entry,
    portrait,
    order,
    rev,
    parts,
    length: lines.length,
    words: lines
      .slice(story ? 1 : 0)
      .join("")
      .replace(/[\s*#]/g, "").length,
    chapters: lines.slice(story ? 1 : 0).filter((x) => x.startsWith("#"))
      .length,
    excerpt:
      lines
        .filter(
          (line, idx) =>
            idx > 0 && parts[idx] !== entry.caption && !line.startsWith("#"),
        )
        .find((x) => x.trim())
        ?.slice(0, 110) || "",
  };
});

function asset(ext, data) {
  const file = "assets/" + digest(data).slice(0, 24) + "." + ext;
  add(file, data);
  return "./" + file;
}

const bundle = await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  write: false,
  target: "es2020",
  minify: true,
  define: {
    __SEARCH__: JSON.stringify(asset("json", JSON.stringify(searchRows))),
    __CATALOG__: JSON.stringify(summaries),
    __TERRAIN__: JSON.stringify(asset("svg", read("src/assets/terrain.svg"))),
  },
});
const styles = ["base", "responsive", "library", "layout", "reading"]
  .map((name) => read("src/styles/" + name + ".css"))
  .join("\n");
const slots = {
  css: asset("css", styles),
  js: asset("js", bundle.outputFiles[0].contents),
};
const html = read("src/index.html").replace(
  /{{(\w+)}}/g,
  (_, key) =>
    slots[key] ??
    (() => {
      throw Error(key);
    })(),
);
if (/<script>|<style>|data:image|\s(?:on\w+|style)=["']/.test(html))
  throw Error("Unexpected inline content");
add("index.html", html);
add(".nojekyll", "");
for (const [file, data] of resources) {
  const dest = path.join("docs", file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, data);
}

// Keep one prior deployment for tabs opened while a release is rolling out.
// Rebuilding the same release must not advance the retention window.
const manifestPath = ".release-assets.json";
const current = [...resources.keys()]
  .filter((x) => x.startsWith("assets/") || x.startsWith("articles/"))
  .sort();
const published = fs.existsSync(manifestPath)
  ? JSON.parse(read(manifestPath))
  : null;
const previous =
  published && JSON.stringify(current) === JSON.stringify(published.current)
    ? published.previous
    : (published?.current ?? []);
const hashes = Object.fromEntries(
  ["index.html", "catalog.json", ...current].map((file) => [
    file,
    digest(resources.get(file)),
  ]),
);
for (const file of previous) {
  if (!hashes[file]) {
    const hash = published.hashes?.[file];
    if (!hash) throw Error("Missing previous checksum for " + file);
    hashes[file] = hash;
  }
}
fs.writeFileSync(
  manifestPath,
  JSON.stringify({ current, previous, hashes }, null, 2) + "\n",
);
for (const dir of ["articles", "assets"]) {
  for (const file of fs.readdirSync("docs/" + dir)) {
    const key = dir + "/" + file;
    if (
      !resources.has(key) &&
      !previous.includes(key) &&
      /^(?:[0-9a-f]{24}\.(?:css|js|jpg|png|webp|svg|json)|\d+-[0-9a-f]{64}\.json)$/.test(
        file,
      )
    )
      fs.unlinkSync("docs/" + key);
  }
}
