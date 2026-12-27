import { world } from "./catalog.ts";
import { heading, btn, safe } from "./ui.ts";
import chronology from "../content/chronology.json";
function timeline() {
  return (
    heading(
      "Chronology",
      "共同年表",
      btn("read/" + world.id, "完整世界观　↗"),
    ) +
    '<p class="sub">收录有明确时间或先后关系的共同经历；世界规则详见完整世界观。</p><div class="rail2">' +
    chronology
      .map(
        ({ when, event, spoiler, links = [] }) =>
          '<div class="event"><h2>' +
          safe(when) +
          "</h2>" +
          (spoiler
            ? '<details class="reveal"><summary>展开经历 · 含剧透</summary>'
            : "") +
          "<p>" +
          safe(event) +
          "</p>" +
          links
            .map(([route, label]) => btn(safe(route), safe(label) + "　↗"))
            .join("") +
          (spoiler ? "</details>" : "") +
          "</div>",
      )
      .join("") +
    "</div>" +
    btn("toc/" + world.id, "世界观目录")
  );
}

export { timeline };
