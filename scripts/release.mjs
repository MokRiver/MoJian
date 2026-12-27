// The public site is read-only here. Never publish bytes that differ from the reviewed manifest.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
const { current, previous, hashes } = JSON.parse(
  await readFile(".release-assets.json", "utf8"),
);
const mode = process.argv[2];
if (!["restore", "verify"].includes(mode))
  throw Error("Expected restore or verify");
const root = "https://mokriver.github.io/MoJian/";
async function checked(path) {
  if (
    !/^(?:index\.html|catalog\.json|assets\/[0-9a-f]{24}\.(?:jpg|png|webp|svg|css|js|json)|articles\/\d+-[0-9a-f]{64}\.json)$/.test(
      path,
    )
  )
    throw Error("Unexpected file " + path);
  const response = await fetch(root + (path === "index.html" ? "" : path), {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error(path + " returned " + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(bytes).digest("hex") !== hashes[path])
    throw Error("Digest mismatch for " + path);
  return bytes;
}
const retained = previous.filter((file) => !current.includes(file));
if (mode === "restore") {
  for (const file of retained) {
    const body = await checked(file);
    await writeFile("docs/" + file, body);
  }
  console.log("Restored", retained.length, "previous assets");
} else {
  const pending = new Set([
    "index.html",
    "catalog.json",
    ...current,
    ...retained,
  ]);
  for (let attempt = 0; attempt < 15; attempt++) {
    for (const path of pending) {
      try {
        await checked(path);
        pending.delete(path);
      } catch (error) {
        console.warn(error.message);
      }
    }
    if (!pending.size) break;
    if (attempt < 14) await delay(10000);
  }
  if (pending.size) throw Error("Unverified " + [...pending].join(", "));
  console.log("Live site matches the build");
}
