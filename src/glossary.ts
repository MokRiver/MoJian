import terms from "../content/glossary.json";
import { safe, heading, btn } from "./ui.ts";

export function glossary() {
  return (
    heading("Glossary", "世界观词典") +
    '<p class="sub">正文里带虚线的词语可以点开查看。每篇只标出第一次出现的位置。</p>' +
    terms
      .map(
        ({ term, meaning, source }) =>
          `<section class="definition"><h2>${safe(term)}</h2><p>${safe(meaning)}</p><a href="#${safe(source)}">查阅设定 ↗</a></section>`,
      )
      .join("")
  );
}

// Match plain text before escaping it. Never inject markup into existing tags.
const matchTerms = new RegExp(
  terms
    .map(({ term }) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length)
    .join("|"),
  "g",
);
export function annotate() {
  const seen = new Set<string>();
  return (line: string) => {
    let html = "",
      start = 0;
    for (const match of line.matchAll(matchTerms)) {
      const term = match[0];
      if (seen.has(term)) continue;
      seen.add(term);
      html +=
        safe(line.slice(start, match.index)) +
        `<button class="term" type="button" aria-haspopup="dialog" aria-controls="meaning">${safe(term)}</button>`;
      start = match.index + term.length;
    }
    return (html + safe(line.slice(start))).replace(
      /\*\*([^*]+)\*\*/g,
      "<strong>$1</strong>",
    );
  };
}
export const meaningDialog = `<dialog id="meaning" class="place-card" aria-labelledby="term-title">
<header><span class="en">词语释义</span><form method="dialog"><button class="btn" aria-label="关闭释义">关闭 ×</button></form></header>
<h2 id="term-title"></h2><p></p><a id="source">查阅设定 ↗</a>${btn("glossary", "世界观词典 ↗")}</dialog>`;

export function wireTerms() {
  const dialog = document.querySelector<HTMLDialogElement>("#meaning")!;
  document
    .querySelectorAll<HTMLButtonElement>("article .term")
    .forEach((button) => {
      button.onclick = () => {
        const item = terms.find((t) => t.term === button.textContent)!;
        dialog.querySelector("h2")!.textContent = item.term;
        dialog.querySelector("p")!.textContent = item.meaning;
        dialog.querySelector("a")!.href = "#" + item.source;
        dialog.showModal();
      };
    });
  dialog.addEventListener("click", (e) => {
    if (e.target instanceof Element && e.target.closest("a")) dialog.close();
  });
}
