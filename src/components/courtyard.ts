import nav from "../../content/navigation.json";
import { btn, safe } from "../ui.ts";
export function courtyard() {
  return (
    '<div class="atlas"><div class="dial" id="courtyard" tabindex="0" aria-label="庭院地图"><svg class="bezel" viewBox="0 0 700 700" aria-hidden="true"><circle class="ring" cx="350" cy="350" r="328" pathLength="100" stroke-dasharray="19 1 8 1 29 1 12 1 27 1"/><circle class="ring" cx="350" cy="350" r="343" pathLength="360" stroke-dasharray=".22 1.78"/></svg><div class="viewport"><div class="pan">' +
    `<a class="route" href="#${safe(nav.courtyard)}"><span class="en">Courtyard</span>庭院 ↗</a>` +
    nav.points
      .map(([path, label, side]) =>
        btn(safe(path), safe(label), "point " + safe(side)),
      )
      .join("") +
    '</div></div></div><div class="mapbar"><button class="btn" data-zoom="-" aria-label="缩小">−</button><output id="zoomVal">100%</output><button class="btn" data-zoom="+" aria-label="放大">＋</button><button class="btn" data-zoom="0">复位</button></div><small class="mouse-help">滚轮缩放，拖动探索周边</small>' +
    '<div class="touch-tools"><button type="button" class="btn" id="mapMode" aria-controls="courtyard">拖动地图</button><small id="mapHint">上下滑动浏览首页</small></div></div>'
  );
}
