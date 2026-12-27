import {
  readFileSync,
  writeFileSync,
  cpSync,
  mkdtempSync,
  rmSync,
  existsSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { validateCatalog } from "../src/model.ts";
import { classify } from "./content-scope.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    locations: { type: "string" },
    slug: { type: "string" },
    caption: { type: "boolean" },
    summary: { type: "string" },
    edition: { type: "string", default: "正文" },
    "alternate-of": { type: "string" },
    "dry-run": { type: "boolean" },
  },
});
if (positionals.length !== 1)
  throw Error(
    "用法 npm run article -- 文件.txt [--caption] [--slug 英文短名] [--summary 公告摘要] [--locations pond,studio] [--dry-run]",
  );
const input = readFileSync(positionals[0]);
const text = new TextDecoder("utf-8", { fatal: true })
  .decode(input)
  .replace(/\r\n?/g, "\n")
  .replace(/\n$/, "");
const lines = text.split("\n");
const title = lines[0].trim();
if (
  !title ||
  title !== lines[0] ||
  text.includes("\0") ||
  !lines.slice(values.caption ? 2 : 1).some((line) => line.trim())
)
  throw Error("第一行须为标题，题注后须有正文");
if (values.caption && !lines[1]?.trim()) throw Error("第二行须为题注");
const read = (name) =>
  JSON.parse(readFileSync("content/" + name + ".json", "utf8"));
const catalog = read("catalog"),
  anchors = read("anchors"),
  releases = read("releases");
const id = catalog.length;
const alternate = values["alternate-of"];
if (alternate !== undefined && !/^(0|[1-9]\d*)$/.test(alternate))
  throw Error("异稿须指定原稿 ID");
const original =
  alternate === undefined ? undefined : catalog[Number(alternate)];
if (alternate !== undefined && (!original || original.title !== title))
  throw Error("请核对原稿编号和标题");
if (
  catalog.some(
    (c) => c.title === title && (!original || c.version === values.edition),
  )
)
  throw Error("标题或稿件版本重复。异稿请指定 --alternate-of 与 --edition");
const entry = {
  id,
  title,
  version: values.edition,
  category: "stories",
  slug: values.slug ?? "story-" + id,
};
if (original) entry.alternateOf = original.id;
if (values.caption) entry.caption = 1;
if (values.locations !== undefined) {
  const available = read("places").map((place) => place.id);
  const ids = values.locations.split(",").map((id) => id.trim());
  if (
    ids.some((id) => !available.includes(id)) ||
    new Set(ids).size !== ids.length
  )
    throw Error("请指定有效且不重复的地点 " + available.join(", "));
  entry.locations = ids;
}
catalog.push(entry);
validateCatalog(catalog);
const article = "content/" + id + ".txt";
if (existsSync(article) || Object.hasOwn(anchors, id))
  throw Error("目标编号已存在");
anchors[id] = lines.map((_, i) => i);
const [major, minor, patch] = releases[0][0].split(".").map(Number);
const version = [major, minor, patch + 1].join(".");
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" })
  .format(new Date())
  .replaceAll("-", ".");
const words = lines
  .slice(1)
  .join("")
  .replace(/[\s*#]/g, "").length;
releases.unshift([
  version,
  date,
  (original ? "新增异稿" : "新故事") + "《" + title + "》",
  values.summary ??
    "收录《" + title + "》" + entry.version + "，共 " + words + " 字。",
]);

// Stage and verify away from the publish directory. No branch switching, commits or network writes.
const json = (x) => JSON.stringify(x, null, 2) + "\n";
const changes = new Map([
  [article, text],
  ["content/catalog.json", json(catalog)],
  ["content/releases.json", json(releases)],
  [
    "content/anchors.json",
    "{\n" +
      Object.entries(anchors)
        .map(([key, ids]) => '  "' + key + '": [' + ids.join(", ") + "]")
        .join(",\n") +
      "\n}\n",
  ],
]);
const manifest = ".release-assets.json";
const snapshots = new Map(
  [...changes.keys(), manifest]
    .filter((f) => f !== article)
    .map((f) => [f, readFileSync(f, "utf8")]),
);
const tmp = mkdtempSync(join(process.cwd(), ".catalog-test-"));
try {
  for (const f of [
    "src",
    "content",
    "package.json",
    "build.mjs",
    "verify.mjs",
    manifest,
  ])
    cpSync(f, join(tmp, f), { recursive: true });
  for (const [path, data] of changes) writeFileSync(join(tmp, path), data);
  for (const script of ["build.mjs", "verify.mjs"])
    execFileSync(process.execPath, [script], { cwd: tmp, stdio: "inherit" });
  changes.set(manifest, readFileSync(join(tmp, manifest), "utf8"));
  const ids = classify([...changes.keys()], read, (name) =>
    JSON.parse(changes.get("content/" + name + ".json")),
  );
  if (!ids.includes(id)) throw Error("发文校验失败");
  if (!values["dry-run"]) {
    for (const [file, base] of snapshots)
      if (readFileSync(file, "utf8") !== base)
        throw Error("文件已被修改 " + file);
    const written = [];
    try {
      for (const [file, data] of changes) {
        writeFileSync(file, data, { flag: file === article ? "wx" : "w" });
        written.push(file);
      }
    } catch (error) {
      for (const file of written.reverse())
        if (file === article) unlinkSync(file);
        else writeFileSync(file, snapshots.get(file));
      throw error;
    }
  }
  console.log(
    values["dry-run"] ? "预检通过" : "已准备，等待 PR",
    version,
    "#read/" + id,
    words + " 字",
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
