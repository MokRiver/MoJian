import { heading, btn, safe } from "./ui.js";
import chronology from "../content/chronology.json";
function timeline() {
  return (
    heading("Chronology", "共同年表", btn("read/2", "完整世界观　↗")) +
    '<p class="sub">收录有明确时间或先后关系的共同经历；世界规则详见完整世界观。</p><div class="rail2">' +
    chronology
      .map(
        ({ when, event, links = [] }) =>
          '<div class="event"><h2>' +
          safe(when) +
          "</h2><p>" +
          safe(event) +
          "</p>" +
          links.map(([route, label]) => btn(route, label + "　↗")).join("") +
          "</div>",
      )
      .join("") +
    "</div>" +
    btn("toc/2", "世界观目录")
  );
}

export { timeline };
