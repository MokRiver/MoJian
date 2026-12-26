import { heading, btn, row, safe, chapterName, tri, topicIndex } from "./ui.js";
import {
  keys,
  titles,
  chapters,
  docs,
  catalog,
  nextDoc,
  count,
  version,
  readingIds,
} from "./catalog.js";
import { navigation } from "./routes.js";
function toc(n) {
  return (
    heading(keys[n], titles[n], btn("read/" + n, "从头阅读")) +
    chapters(n)
      .map((i, k) =>
        row("read/" + n + "/" + i, k + 1, safe(chapterName(docs[n][i]))),
      )
      .join("")
  );
}

function editionLinks(id) {
  const original = catalog[id].alternateOf ?? id;
  const others = catalog.filter(
    (c) => c.id !== id && (c.alternateOf ?? c.id) === original,
  );
  if (!others.length) return "";
  return `<div class="articleNav">${others.map((c) => btn("read/" + c.id, "切换至" + c.version + "　↗")).join("")}</div>`;
}

function paragraph(id, index) {
  if (id > 2 && index === 0) return "";
  const line = docs[id][index];
  if (line.startsWith("#"))
    return `<h2 id="part${index}">${safe(line.replace(/^#+ /, ""))}</h2>`;
  const caption = id === 4 && index === 1 ? ' class="caption"' : "";
  const text = safe(line).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return `<p${caption} id="part${index}">${text}</p>`;
}

function reader(id) {
  const fallback = ["people", "orca", "world"][id] ?? "stories";
  const back =
    navigation.previous && navigation.previous !== navigation.active
      ? navigation.previous
      : fallback;
  const next = nextDoc(id);
  return `<div class="reader ${id < 3 ? "reference" : "fiction"}">
 <div class="readbar">
 <button class="btn" id="back" data-to="${back}">← 返回</button>
 <button id="save" class="btn" aria-pressed="false">书签</button>
 ${id < 3 ? btn("toc/" + id, "目录") : ""}
 <output aria-label="阅读进度"></output>
 <button class="btn" aria-label="减小字号" data-delta="-1">A−</button>
 <button class="btn" aria-label="增大字号" data-delta="1">A＋</button>
 </div>
 <article>
 <span class="en">// ${keys[id]}</span><h1>${titles[id]}</h1>${tri}
 <small>${count(id)}${id > 2 ? "　│　" + version(id) : ""}</small>
 ${editionLinks(id)}${topicIndex(id)}
 ${readingIds(id)
   .map((i) => paragraph(id, i))
   .join("")}
 </article>
 <div class="actions">${btn("read/" + next, "接着读 / " + titles[next], "primary")}${btn("files", "全部档案")}</div>
 </div>`;
}

export { reader, toc };
