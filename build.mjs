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
add("catalog.json", JSON.stringify(catalog));
// Stable paragraph IDs are public. Insert new IDs alongside new lines, never renumber.
const anchors = JSON.parse(read("content/anchors.json"));
const summaries = catalog.map(
  ({ id, title, version, alternateOf, category }, i) => {
    if (
      id !== i ||
      ![title, version].every(
        (x) => typeof x === "string" && x.length < 100 && !/[<>&"']/.test(x),
      ) ||
      !title ||
      (alternateOf != null &&
        (!Number.isInteger(alternateOf) ||
          alternateOf < 3 ||
          alternateOf >= id))
    )
      throw Error("Invalid entry " + i);
    const text = read("content/" + i + ".txt").replaceAll("\r", ""),
      lines = text.split("\n");
    if (lines.length < 2 || (i >= 3 && title !== lines[0]))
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
    const rev = digest(text);
    add(
      "articles/" + i + "-" + rev + ".json",
      JSON.stringify({ id, title, version, rev, paragraphs: lines }),
    );
    return {
      id,
      title,
      version,
      alternateOf,
      category,
      rev,
      parts,
      length: lines.length,
      words: lines
        .slice(i < 3 ? 0 : 1)
        .join("")
        .replace(/[\s*#]/g, "").length,
      chapters: lines.filter((x) => x.startsWith("#")).length,
      excerpt:
        lines
          .slice(i === 4 ? 2 : 1)
          .find((x) => x.trim())
          ?.slice(0, 110) || "",
    };
  },
);

function asset(ext, data) {
  const file = "assets/" + digest(data).slice(0, 24) + "." + ext;
  add(file, data);
  return "./" + file;
}
const art = asset("jpg", fs.readFileSync("src/assets/inkwu.jpg"));
const bundle = await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  write: false,
  target: "es2020",
  minify: true,
  define: {
    __CATALOG__: JSON.stringify(summaries),
    __ART__: JSON.stringify(art),
  },
});
const styles = ["base", "responsive", "library", "layout", "reading"]
  .map((name) => read("src/styles/" + name + ".css"))
  .join("\n");
const slots = {
  css: asset("css", styles),
  js: asset("js", bundle.outputFiles[0].contents),
  map: read("src/assets/terrain.svg"),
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
// Remove only generated files whose hashes are no longer referenced.
for (const dir of ["articles", "assets"])
  for (const file of fs.readdirSync("docs/" + dir)) {
    const key = dir + "/" + file;
    if (
      !resources.has(key) &&
      /^(?:[0-9a-f]{24}\.(?:css|js|jpg)|\d+-[0-9a-f]{64}\.json)$/.test(file)
    )
      fs.unlinkSync("docs/" + key);
  }
