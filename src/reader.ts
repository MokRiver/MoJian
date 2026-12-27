import { onward } from "./guide.ts";
import { annotate, meaningDialog } from "./glossary.ts";
import { profilePath } from "./model.ts";
import { heading, btn, row, safe, chapterName, tri, topicIndex } from "./ui.ts";
import {
  keys,
  titles,
  chapters,
  paragraphs,
  isStory,
  hasIndex,
  editions,
  catalog,
  nextDoc,
  count,
  version,
  readingIds,
} from "./catalog.ts";
import { navigation } from "./routes.ts";
function toc(n: number) {
  return (
    heading(keys[n], titles[n], btn("read/" + n, "从头阅读")) +
    chapters(n)
      .map((i, k) =>
        row("read/" + n + "/" + i, k + 1, safe(chapterName(paragraphs(n)[i]))),
      )
      .join("")
  );
}

function editionLinks(id: number) {
  const others = editions(id);
  if (!others.length) return "";
  return `<div class="articleNav">${others.map((c) => btn("read/" + c.id, "切换至" + c.version + "　↗")).join("")}</div>`;
}

function paragraph(
  id: number,
  index: number,
  render: ReturnType<typeof annotate>,
) {
  if (isStory(id) && index === 0) return "";
  const line = paragraphs(id)[index];
  if (line.startsWith("#"))
    return `<h2 id="part${index}">${safe(line.replace(/^#+ /, ""))}</h2>`;
  const caption = index === catalog[id].caption ? ' class="caption"' : "";
  const text = render(line);
  return `<p${caption} id="part${index}">${text}</p>`;
}

function reader(id: number) {
  const fallback =
    catalog[id].category === "people"
      ? profilePath(catalog[id])
      : catalog[id].category;
  const back =
    navigation.previous && navigation.previous !== navigation.active
      ? navigation.previous
      : fallback;
  const next = nextDoc(id);
  const render = annotate();
  return `<div class="reader ${!isStory(id) ? "reference" : "fiction"}">
 <div class="readbar">
 <button class="btn" id="back" data-to="${back}">← 返回</button>
 <button id="save" class="btn" aria-pressed="false">书签</button>
 ${hasIndex(id) ? btn("toc/" + id, "目录") : ""}
 <output aria-label="阅读进度"></output>
 <button class="btn" aria-label="减小字号" data-delta="-1">A−</button>
 <button class="btn" aria-label="增大字号" data-delta="1">A＋</button>
 </div>
 <article>
 <span class="en">// ${keys[id]}</span><h1>${titles[id]}</h1>${tri}
 <small>${count(id)}${isStory(id) ? "　│　" + version(id) : ""}</small>
 ${editionLinks(id)}${topicIndex(id)}
 ${readingIds(id)
   .map((i) => paragraph(id, i, render))
   .join("")}
 </article>
 ${meaningDialog}
 <div class="actions">${onward(id) || btn("read/" + next, "接着读 / " + titles[next], "primary")}${btn("files", "全部档案")}</div>
 </div>`;
}

export { reader, toc };
