import { heading, tri, safe, btn } from "./ui.js";
import { art, keys, titles, docs } from "./catalog.js";
function people(n) {
  return (
    heading(
      "Character files",
      "人物档案",
      '<div class="tabs">' +
        ["墨何", "墨鱼"]
          .map(
            (s, i) =>
              '<a class="choice" ' +
              (i === n ? 'aria-current="page"' : "") +
              ' href="#' +
              (i ? "orca" : "people") +
              '">' +
              s +
              "</a>",
          )
          .join("") +
        "</div>",
    ) +
    '<div class="feature">' +
    (n
      ? '<div class="verse">纸上千重浪<br>人间一盏茶</div>'
      : '<img class="art" src="' + art + '" alt="墨何的着衣兽人形态">') +
    '<div><span class="en">// ' +
    keys[n] +
    '</span><h2 class="character-title">' +
    titles[n] +
    "</h2>" +
    tri +
    "<p>" +
    safe(docs[n][1]).replaceAll("*", "").replaceAll(" · ", " / ") +
    '</p><p class="portrait-note">' +
    safe(docs[n][2]) +
    '</p><div class="actions">' +
    btn("read/" + n, "阅读完整档案　↗", "primary") +
    btn("toc/" + n, "章节目录") +
    "</div></div></div>"
  );
}

export { people };
