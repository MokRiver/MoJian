import type { Summary } from "./model.ts";
declare const __CATALOG__: Summary[];
export const catalog = __CATALOG__;
export const characters = catalog.filter((c) => c.category === "people");
export const world = catalog.find((c) => c.category === "world")!;
export const isStory = (id: number) => catalog[id].category === "stories";
export const hasIndex = (id: number) =>
  !isStory(id) || catalog[id].chapters >= 2;
export const titles = catalog.map((c) => c.title);
export const keys = catalog.map(
  (c) =>
    c.label ??
    (isStory(c.id)
      ? "STORY / " + String(c.id).padStart(2, "0")
      : c.slug.toUpperCase()),
);
export const docs: Array<Record<number, string> | null> = catalog.map(
  () => null,
);
export function paragraphs(id: number) {
  const loaded = docs[id];
  if (!loaded) throw Error("Document not loaded: " + id);
  return loaded;
}
export const count = (id: number) =>
  catalog[id].words.toLocaleString("zh-CN") + " 字";
export const readingIds = (n: number) => catalog[n].order;
export const firstBody = (id: number) => catalog[id].parts[isStory(id) ? 1 : 0];
export const chapters = (n: number) =>
  readingIds(n).filter(
    (i) => (!isStory(n) || i !== 0) && paragraphs(n)[i].startsWith("#"),
  );
export const version = (id: number) => catalog[id].version;
export const allStories = catalog
  .filter((c) => !c.unlisted && isStory(c.id))
  .map((c) => c.id);
export const primaryStories = allStories
  .filter((id) => catalog[id].alternateOf == null)
  .reverse();
export const storyRoot = (id: number) => catalog[id].alternateOf ?? id;
export const editions = (id: number) =>
  catalog.filter(
    (c) => !c.unlisted && storyRoot(c.id) === storyRoot(id) && c.id !== id,
  );
const ordered = [
  ...characters.map((c) => c.id),
  ...catalog.filter((c) => c.category === "world").map((c) => c.id),
  ...primaryStories.flatMap((id) => [id, ...editions(id).map((c) => c.id)]),
];
export const nextDoc = (id: number) =>
  ordered[
    (ordered.indexOf(catalog[id].unlisted ? storyRoot(id) : id) + 1) %
      ordered.length
  ];
export const nameOf = (id: number) =>
  titles[id] + (isStory(id) ? " / " + version(id) : "");
const inflight = new Map<number, Promise<void>>();
export async function loadDoc(n: number) {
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
          !a.paragraphs.every((x: unknown) => typeof x === "string")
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
