import profiles from "../content/profiles.json";
const catalog = __CATALOG__,
  docs = catalog.map(() => null),
  art = __ART__;
const titles = catalog.map((x) => x.title),
  keys = catalog.map(
    (x, i) =>
      ["INKWU", "INKORCA", "CHRONOLOGY"][i] ||
      "STORY / " + String(i).padStart(2, "0"),
  );
const count = (n) => catalog[n].words.toLocaleString("zh-CN") + " 字";
// Paragraph IDs remain in source order, independent of the reading sequence.
function readingIds(n) {
  const ids = catalog[n].parts;
  if (!profiles[n]) return ids;
  const order = [0, 1, 2, ...profiles[n].flat()];
  return order.length === ids.length &&
    order.every((i) => ids.includes(i)) &&
    new Set(order).size === ids.length
    ? order
    : ids;
}
const chapters = (n) => readingIds(n).filter((i) => docs[n][i].startsWith("#"));
const version = (n) => catalog[n].version,
  allStories = catalog.slice(3).map((c) => c.id),
  primaryStories = allStories
    .filter((i) => catalog[i].alternateOf == null)
    .reverse(),
  ordered = [
    0,
    1,
    2,
    ...primaryStories.flatMap((i) => [
      i,
      ...allStories.filter((n) => catalog[n].alternateOf === i),
    ]),
  ],
  nextDoc = (n) => ordered[(ordered.indexOf(n) + 1) % ordered.length];
const nameOf = (n) => titles[n] + (n > 2 ? " / " + version(n) : "");
const inflight = new Map();
async function loadDoc(n) {
  if (docs[n]) return;
  if (!inflight.has(n))
    inflight.set(
      n,
      (async () => {
        const r = await fetch(
          "./articles/" + n + "-" + catalog[n].rev + ".json",
          { credentials: "same-origin", signal: AbortSignal.timeout(15000) },
        );
        if (!r.ok) throw Error("load");
        const a = await r.json();
        if (
          a.id !== n ||
          a.rev !== catalog[n].rev ||
          !Array.isArray(a.paragraphs) ||
          !a.paragraphs.every((x) => typeof x === "string")
        )
          throw Error("version");
        if (a.paragraphs.length !== catalog[n].parts.length)
          throw Error("paragraph count");
        docs[n] = Object.fromEntries(
          catalog[n].parts.map((part, i) => [part, a.paragraphs[i]]),
        );
      })().finally(() => inflight.delete(n)),
    );
  return inflight.get(n);
}

export {
  art,
  keys,
  titles,
  docs,
  primaryStories,
  count,
  catalog,
  version,
  allStories,
  nameOf,
  readingIds,
  loadDoc,
  chapters,
  nextDoc,
};
