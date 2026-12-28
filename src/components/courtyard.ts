import places from "../../content/places.json";
import { catalog, nameOf } from "../catalog.ts";
import { safe } from "../ui.ts";

type Place = (typeof places)[number];
function marker(place: Place) {
  const center = place.id === "courtyard";
  return `<button type="button" class="${center ? "route" : "btn point " + safe(place.position)}" aria-haspopup="dialog" aria-controls="place-${safe(place.id)}">${center ? '<span class="en">Courtyard</span>' : ""}${safe(place.name)}${center ? " ↗" : ""}</button>`;
}

function card(place: Place) {
  const links = [...place.links];
  for (const story of catalog) {
    if (
      !story.unlisted &&
      story.locations?.includes(place.id) &&
      !links.some(([url]) => url.split("/")[1] === String(story.id))
    )
      links.push(["read/" + story.id, nameOf(story.id)]);
  }
  const id = "place-" + safe(place.id);
  return `<dialog class="place-card" id="${id}" aria-labelledby="${id}-name">
 <header><span class="en">${safe(place.area)} / ${safe(place.id.toUpperCase())}</span><form method="dialog"><button class="btn" aria-label="关闭地点卡片">关闭 ×</button></form></header>
 <h2 id="${id}-name">${safe(place.name)}</h2><p>${safe(place.intro)}</p>
 ${links.map(([url, label]) => `<a href="#${safe(url)}">${safe(label)}<span aria-hidden="true">↗</span></a>`).join("")}
 </dialog>`;
}
export function courtyard() {
  return (
    '<div class="atlas"><div class="dial" id="courtyard" role="button" tabindex="0" aria-label="展开曲池别院地图" aria-haspopup="dialog" aria-controls="mapExplorer"><svg class="bezel" viewBox="0 0 700 700" aria-hidden="true"><circle class="ring" cx="350" cy="350" r="328" pathLength="100" stroke-dasharray="19 1 8 1 29 1 12 1 27 1"/><circle class="ring" cx="350" cy="350" r="343" pathLength="360" stroke-dasharray=".22 1.78"/></svg><div class="viewport"><div class="pan" inert>' +
    places.map(marker).join("") +
    "</div></div></div>" +
    places.map(card).join("") +
    '<dialog id="mapExplorer" aria-label="全屏地图"><header><strong>曲池别院地图</strong><span class="en">COURTYARD</span><button type="button" class="btn" id="mapMode">收起地图 ×</button></header><footer><small>拖动探索 · 选择地点阅读</small>' +
    '<div class="mapbar"><button class="btn" data-zoom="-" aria-label="缩小">−</button><output id="zoomVal">100%</output><button class="btn" data-zoom="+" aria-label="放大">＋</button><button class="btn" data-zoom="0">复位</button></div></footer></dialog></div>'
  );
}
