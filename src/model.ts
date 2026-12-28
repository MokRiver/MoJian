// IDs are permanent storage keys. Classification and navigation never depend on their position.
export type Category = "people" | "world" | "stories";
export interface Entry {
  id: number;
  slug: string;
  title: string;
  category: Category;
  version: string;
  alternateOf?: number;
  unlisted?: boolean;
  label?: string;
  alias?: "people" | "orca";
  portrait?: string;
  alt?: string;
  verse?: string[];
  caption?: number;
  sample?: boolean;
  locations?: string[];
}
export interface Summary extends Entry {
  rev: string;
  length: number;
  parts: number[];
  order: number[];
  chapters: number;
  excerpt: string;
  words: number;
}
export function profilePath(entry: Entry) {
  return entry.alias ?? "character/" + entry.slug;
}
export function readingOrder(parts: number[], groups?: number[][]) {
  if (!groups) return parts;
  const order = [0, 1, 2, ...groups.flat()];
  if (
    order.length !== parts.length ||
    new Set(order).size !== parts.length ||
    !order.every((p) => parts.includes(p))
  )
    throw Error("Invalid profile order");
  return order;
}
export function validateCatalog(entries: Entry[]) {
  const slugs = new Set<string>(),
    aliases = new Set<string>();
  for (const [index, c] of entries.entries()) {
    const fail = (why: string) => {
      throw Error("Invalid catalog entry " + index + " (" + why + ")");
    };
    if (c.id !== index || !["people", "world", "stories"].includes(c.category))
      fail("ID or category");
    if (
      typeof c.slug !== "string" ||
      !/^[a-z][a-z0-9-]*$/.test(c.slug) ||
      slugs.has(c.slug)
    )
      fail("slug");
    slugs.add(c.slug);
    if (
      !c.title ||
      ![c.title, c.version, c.label ?? ""].every(
        (s) => typeof s === "string" && s.length < 100 && !/[<>&"']/.test(s),
      )
    )
      fail("text");
    if (c.alias !== undefined) {
      if (
        c.category !== "people" ||
        !["people", "orca"].includes(c.alias) ||
        aliases.has(c.alias)
      )
        fail("alias");
      aliases.add(c.alias);
    }
    if (
      c.portrait !== undefined &&
      (c.category !== "people" ||
        typeof c.portrait !== "string" ||
        !/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(c.portrait))
    )
      fail("portrait");
    if (
      c.verse !== undefined &&
      (!Array.isArray(c.verse) ||
        !c.verse.every((line) => typeof line === "string"))
    )
      fail("verse");
    if (
      c.unlisted != null &&
      (typeof c.unlisted !== "boolean" || c.alternateOf == null)
    )
      fail("unlisted");
    if (c.alternateOf != null) {
      const original = entries[c.alternateOf];
      if (
        c.category !== "stories" ||
        !Number.isInteger(c.alternateOf) ||
        c.alternateOf >= c.id ||
        original?.category !== "stories" ||
        original.alternateOf != null
      )
        fail("alternateOf");
    }
    if (c.category === "stories" && !c.version) fail("version");
    if (
      c.caption !== undefined &&
      (c.category !== "stories" || !Number.isInteger(c.caption))
    )
      fail("caption");
  }
  if (!entries.some((e) => e.category === "world") || !aliases.has("people"))
    throw Error("Missing primary world or character");
}
