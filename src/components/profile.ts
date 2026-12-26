import type { Entry } from "../model.ts";
import { profilePath } from "../model.ts";
import { characters, keys } from "../catalog.ts";
import { safe, row } from "../ui.ts";

export function tabs(current: number) {
  return `<div class="tabs character-tabs">${characters
    .map(
      (c) =>
        `<a class="choice" ${current === c.id ? 'aria-current="page"' : ""} href="#${profilePath(c)}">${safe(c.title)}</a>`,
    )
    .join("")}</div>`;
}
export function portrait(entry: Entry) {
  if (entry.portrait)
    return `<img class="art" src="${entry.portrait}" alt="${safe(entry.alt ?? entry.title)}">`;
  return `<div class="verse">${(entry.verse ?? [entry.title]).map(safe).join("<br>")}</div>`;
}
export function featuredCharacter() {
  const c = characters.find((c) => c.portrait) ?? characters[0];
  return `<a class="poster" href="#${profilePath(c)}">${portrait(c)}<span class="en">${keys[c.id]}</span><strong>${safe(c.title)}　↗</strong></a>`;
}
export const characterList = () =>
  characters
    .map((c, i) => row(profilePath(c), i + 1, c.title, keys[c.id]))
    .join("");
