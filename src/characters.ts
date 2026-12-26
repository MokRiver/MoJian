import { heading, tri, safe, btn } from "./ui.ts";
import { catalog, keys, paragraphs } from "./catalog.ts";
import { tabs, portrait } from "./components/profile.ts";
export function people(id: number) {
  const entry = catalog[id],
    lines = paragraphs(id);
  return (
    heading("Character files", "人物档案", tabs(id)) +
    `<div class="feature">${portrait(entry)}
 <div><span class="en">// ${keys[id]}</span><h2 class="character-title">${safe(entry.title)}</h2>
 ${tri}<p>${safe(lines[1]).replaceAll("*", "").replaceAll(" · ", " / ")}</p>
 <p class="portrait-note">${safe(lines[2])}</p>
 <div class="actions">${btn("read/" + id, "阅读完整档案　↗", "primary")}${btn("toc/" + id, "章节目录")}</div>
 </div></div>`
  );
}
