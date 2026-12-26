// Build an isolated copy. Fixture records never enter the published catalog or release manifest.
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import assert from "node:assert/strict";
import { validateCatalog, readingOrder } from "../src/model.ts";

const root = mkdtempSync(join(process.cwd(), ".catalog-test-"));
try {
  for (const file of [
    "src",
    "content",
    "build.mjs",
    "verify.mjs",
    "package.json",
  ])
    cpSync(file, join(root, file), { recursive: true });
  const read = (name) =>
    JSON.parse(readFileSync(join(root, "content", name + ".json"), "utf8"));
  const catalog = read("catalog"),
    anchors = read("anchors");
  const person = catalog.length;
  const add = (fields, lines, parts) => {
    const id = catalog.length;
    catalog.push({ id, version: "", ...fields });
    anchors[id] = parts;
    writeFileSync(join(root, "content", id + ".txt"), lines.join("\n"));
  };
  add(
    { category: "people", slug: "fixture-person", title: "测试角色" },
    ["题记", "**简介**", "人物概述", "## 第一节", "新增段落", "独立检索标记"],
    [0, 1, 2, 3, 9, 4],
  );
  add(
    {
      category: "stories",
      slug: "fixture-story",
      title: "测试故事",
      version: "初稿",
    },
    ["测试故事", "测试段落"],
    [0, 12],
  );
  add(
    { category: "world", slug: "fixture-world", title: "测试设定" },
    ["# 新章", "设定正文"],
    [0, 1],
  );
  validateCatalog(catalog);
  assert.throws(
    () =>
      validateCatalog([...catalog, { ...catalog[person], id: catalog.length }]),
    /slug/,
  );
  assert.throws(() => readingOrder([0, 1, 2, 3, 4], [[3, 3]]), /order/);
  for (const [name, value] of Object.entries({ catalog, anchors }))
    writeFileSync(join(root, "content", name + ".json"), JSON.stringify(value));
  for (const script of ["build.mjs", "verify.mjs"])
    execFileSync(process.execPath, [script], {
      cwd: root,
      stdio: "inherit",
      env: { ...process.env, TEST_PERSON_ID: String(person) },
    });
} finally {
  rmSync(root, { recursive: true, force: true });
}
