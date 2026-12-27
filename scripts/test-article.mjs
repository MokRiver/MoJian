import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
  readFileSync,
} from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { classify } from "./content-scope.mjs";
const cwd = mkdtempSync(join(process.cwd(), ".catalog-test-"));
const run = (cmd, ...args) =>
  execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: "pipe" }).trim();
const git = (...args) => run("git", ...args);
const commit = () => {
  git("add", ".");
  git(
    "-c",
    "user.name=Test",
    "-c",
    "user.email=test@example.org",
    "commit",
    "-qm",
    "fixture",
  );
  return git("rev-parse", "HEAD");
};
const data = (name) =>
  JSON.parse(readFileSync(join(cwd, "content", name + ".json"), "utf8"));
try {
  for (const file of [
    "src",
    "scripts",
    "content",
    "package.json",
    "build.mjs",
    "verify.mjs",
    ".release-assets.json",
    ".gitignore",
  ])
    cpSync(file, join(cwd, file), { recursive: true });
  git("init", "--object-format=sha256");
  writeFileSync(
    join(cwd, "story.txt"),
    "隔离测试样稿\r\n题注\r\n第一段。\r\n第二段。",
  );
  const base = commit();
  const old = {
    catalog: data("catalog"),
    anchors: data("anchors"),
    releases: data("releases"),
  };
  const id = old.catalog.length;
  const prepare = (...args) =>
    run(
      process.execPath,
      "scripts/article.mjs",
      "story.txt",
      "--caption",
      ...args,
    );
  prepare("--dry-run");
  assert.equal(git("status", "--porcelain"), "");
  assert.throws(() => prepare("--locations", "unknown"), /地点/);
  prepare("--locations", "pond,studio");
  assert.deepEqual(data("catalog")[id].locations, ["pond", "studio"]);
  const changed = commit();
  const files = git("diff", "--name-only", base, changed).split("\n");
  assert.equal(files.length, 5);
  assert.deepEqual(data("anchors")[id], [0, 1, 2, 3]);
  assert.throws(() => prepare(), /重复/);
  assert.equal(git("status", "--porcelain"), "");
  const detect = (sha) =>
    execFileSync(process.execPath, ["scripts/content-scope.mjs"], {
      cwd,
      encoding: "utf8",
      env: { ...process.env, BASE_SHA: sha },
    }).trim();
  assert.equal(detect(base), "articles=" + id);
  assert.equal(detect(changed), "articles=");
  for (const path of [
    "src/reader.ts",
    ".github/workflows/check.yml",
    "content/0.txt",
    "package.json",
  ])
    assert.deepEqual(
      classify([...files, path], (n) => old[n], data),
      [],
    );
  const invalid = data("anchors");
  invalid[0].reverse();
  assert.deepEqual(
    classify(
      files,
      (n) => old[n],
      (n) => (n === "anchors" ? invalid : data(n)),
    ),
    [],
  );
  console.log("Article preparation, duplicate handling and CI scope passed");
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
