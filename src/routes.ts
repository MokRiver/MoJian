import chronology from "../content/chronology.json";
import { catalog, characters, isStory, hasIndex } from "./catalog.ts";
import { profilePath } from "./model.ts";
export const navigation = { active: "", previous: "" };
export const characterAt = (path: string) =>
  characters.find(
    (c) => profilePath(c) === path || "character/" + c.slug === path,
  );
export function adjacentCharacter(path: string, step: number) {
  const current = characterAt(path);
  if (!current) return;
  return profilePath(
    characters[
      (characters.indexOf(current) + step + characters.length) %
        characters.length
    ],
  );
}
export function valid(path: string) {
  if (
    /^(home|guide|glossary|updates|group\/(people|world)|world|stories|files|settings|search|saved)$/.test(
      path,
    ) ||
    characterAt(path) ||
    chronology.some((event) => path === "world/" + event.id)
  )
    return path;
  const match = /^(read|toc)\/(0|[1-9]\d{0,5})(?:\/(0|[1-9]\d{0,6}))?$/.exec(
    path,
  );
  if (!match) return "home";
  const [, screen, id, part] = match;
  const entry = catalog[Number(id)];
  if (!entry) return "home";
  if (screen === "toc")
    return part === undefined && hasIndex(entry.id) ? path : "home";
  if (part === "0" && isStory(entry.id)) return "read/" + id;
  return part === undefined || entry.parts.includes(Number(part))
    ? path
    : "home";
}
export function resolveRoute(path: string) {
  const [key, id, part] = path.split("/");
  const person = characterAt(path);
  const doc =
    person ?? (["read", "toc"].includes(key) ? catalog[Number(id)] : undefined);
  return {
    key,
    id,
    part,
    person,
    doc,
    tab: doc?.category ?? (key === "group" ? id : key),
  };
}
