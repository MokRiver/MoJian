// A missing or ambiguous comparison always selects the full suite.
import { execFileSync } from "node:child_process";
import { isDeepStrictEqual as same } from "node:util";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const metadata = new Set([
  "content/catalog.json",
  "content/anchors.json",
  "content/releases.json",
  ".release-assets.json",
]);
const storyFields = new Set([
  "id",
  "slug",
  "title",
  "category",
  "version",
  "caption",
  "alternateOf",
  "locations",
]);

export function classify(files, before, after) {
  const ids = [];
  for (const path of files) {
    if (metadata.has(path)) continue;
    const match = /^content\/(0|[1-9]\d*)\.txt$/.exec(path);
    if (!match) return [];
    ids.push(Number(match[1]));
  }
  if (
    !ids.length ||
    !files.includes(".release-assets.json") ||
    !files.includes("content/releases.json")
  )
    return [];
  const old = before("catalog"),
    current = after("catalog");
  // Existing catalog records and anchors must stay intact.
  if (!same(old, current.slice(0, old.length))) return [];
  if (
    current
      .slice(old.length)
      .some(
        (entry, i) =>
          entry.id !== old.length + i ||
          !ids.includes(entry.id) ||
          Object.keys(entry).some((key) => !storyFields.has(key)),
      )
  )
    return [];
  if (ids.some((id) => current[id]?.category !== "stories")) return [];
  const anchors = after("anchors");
  if (
    !same(
      before("anchors"),
      Object.fromEntries(
        Object.entries(anchors).filter(([id]) => Number(id) < old.length),
      ),
    )
  )
    return [];
  const [release, ...history] = after("releases");
  if (!same(history, before("releases"))) return [];
  const [major, minor, patch] = history[0][0].split(".").map(Number);
  if (release[0] !== [major, minor, patch + 1].join(".")) return [];
  return ids;
}

function detect(base) {
  const git = (...args) =>
    execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  if (
    !/^[a-f0-9]{64}$/.test(base) ||
    git("rev-parse", "HEAD^1").trim() !== base
  )
    return [];
  const files = git("diff", "--no-renames", "--name-only", "-z", base, "HEAD")
    .split("\0")
    .filter(Boolean);
  if (
    !files.length ||
    git(
      "diff",
      "--no-renames",
      "--name-only",
      "--diff-filter=CDRTUXB",
      base,
      "HEAD",
    ).trim()
  )
    return [];
  return classify(
    files,
    (name) => JSON.parse(git("show", base + ":content/" + name + ".json")),
    (name) => JSON.parse(readFileSync("content/" + name + ".json", "utf8")),
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  let ids = [];
  try {
    ids = detect(process.env.BASE_SHA ?? "");
  } catch {
    console.error("Comparison unavailable. Running the full suite.");
  }
  console.log("articles=" + ids.join(","));
}
