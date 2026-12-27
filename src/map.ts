import { $ } from "./ui.ts";
// Inline only after visiting Home, so SVG colors still follow the theme.
declare const __TERRAIN__: string;
let terrain: Promise<Element> | undefined;
async function mountTerrain(layer: HTMLElement) {
  try {
    terrain ??= fetch(__TERRAIN__, { signal: AbortSignal.timeout(15000) }).then(
      async (response) => {
        if (!response.ok) throw Error("terrain");
        const svg = new DOMParser().parseFromString(
          await response.text(),
          "image/svg+xml",
        ).documentElement;
        if (svg.localName !== "svg") throw Error("terrain");
        return svg;
      },
    );
    const svg = await terrain;
    if (layer.isConnected) layer.prepend(document.importNode(svg, true));
  } catch {
    terrain = undefined;
    if (layer.isConnected)
      layer
        .closest(".dial")!
        .setAttribute("aria-label", "地图背景未加载，地点链接仍可用");
  }
}
function wireMap() {
  const d = $(".dial")!,
    layer = $(".pan")!;
  if (!d || !layer) return;
  mountTerrain(layer);
  d.querySelectorAll<HTMLButtonElement>('[aria-haspopup="dialog"]').forEach(
    (marker) => {
      const dialog = document.getElementById(
        marker.getAttribute("aria-controls")!,
      ) as HTMLDialogElement;
      marker.onclick = () => dialog.showModal();
      dialog.onclick = (e) => {
        if (e.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
          dialog.close();
      };
    },
  );
  const points = new Map<number, [number, number]>();
  let z = 1,
    x = 0,
    y = 0,
    moved = false,
    start: [number, number];
  const toggle = $("#mapMode")!;
  function setExploring(enabled: boolean) {
    d.classList.toggle("exploring", enabled);
    toggle.textContent = enabled ? "完成" : "拖动地图";
    $("#mapHint")!.textContent = enabled
      ? "单指拖动，双指缩放"
      : "上下滑动浏览首页";
    points.clear();
    moved = false;
    d.classList.remove("drag");
  }
  toggle.onclick = () => setExploring(!d.classList.contains("exploring"));
  const pos = (e: MouseEvent): [number, number] => {
    let r = d.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  function render() {
    let w = d.clientWidth,
      low = w * (0.96 - 1.5 * z),
      high = w * (0.5 * z + 0.04);
    x = Math.min(high, Math.max(low, x));
    y = Math.min(high, Math.max(low, y));
    layer.style.transform =
      "translate(" + x + "px," + y + "px) scale(" + z + ")";
    layer.style.setProperty("--inv", String(1 / z));
    $("#zoomVal")!.textContent = Math.round(z * 100) + "%";
  }
  function zoom(f: number, a = d.clientWidth / 2, b = a) {
    let next = Math.min(5, Math.max(1, z * f));
    x = a - ((a - x) * next) / z;
    y = b - ((b - y) * next) / z;
    z = next;
    render();
  }
  d.onwheel = (e) => {
    if ((z === 1 && e.deltaY > 0) || (z === 5 && e.deltaY < 0)) return;
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.04 : 0.0016)), ...pos(e));
  };
  function measure() {
    let [a, b = a] = points.values();
    return [
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      Math.hypot(a[0] - b[0], a[1] - b[1]),
    ];
  }
  d.ondragstart = (e) => e.preventDefault();
  d.onpointerdown = (e) => {
    if (e.button !== 0) return;
    // Let the browser scroll before a finger moves, including on map links.
    if (e.pointerType === "touch" && !d.classList.contains("exploring")) {
      moved = false;
      return;
    }
    if (!points.size) {
      moved = false;
      start = pos(e);
    }
    points.set(e.pointerId, pos(e));
    if (points.size > 1) moved = true;
    if (e.target instanceof Element) e.target.setPointerCapture(e.pointerId);
    d.classList.add("drag");
  };
  d.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    let [a, b, l] = measure(),
      p = pos(e);
    if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) < 5) return;
    moved = true;
    points.set(e.pointerId, p);
    let [c, f, k] = measure();
    x += c - a;
    y += f - b;
    zoom(l && k ? k / l : 1, c, f);
  };
  d.onpointerup =
    d.onpointercancel =
    d.onlostpointercapture =
      (e) => {
        points.delete(e.pointerId);
        if (!points.size) d.classList.remove("drag");
      };
  d.addEventListener(
    "click",
    (e) => {
      if (moved && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  d.ondblclick = (e) => {
    if (e.target instanceof Element && !e.target.closest("a,button"))
      zoom(z >= 5 ? 0.2 : 1.5, ...pos(e));
  };
  if (typeof ResizeObserver !== "undefined") {
    window.inkObserver?.disconnect();
    window.inkObserver = new ResizeObserver(render);
    window.inkObserver.observe(d);
  }
  const act = (v: string) => {
    if (v === "0") {
      setExploring(false);
      x = y = 0;
      z = 1;
      render();
    } else zoom(v === "+" ? 1.25 : 0.8);
  };
  document
    .querySelectorAll<HTMLButtonElement>("[data-zoom]")
    .forEach((b) => (b.onclick = () => act(b.dataset.zoom!)));
  d.onkeydown = (e) => {
    if (["+", "-", "=", "0"].includes(e.key)) act(e.key === "=" ? "+" : e.key);
    else if (e.key.startsWith("Arrow")) {
      x += e.key === "ArrowLeft" ? 35 : e.key === "ArrowRight" ? -35 : 0;
      y += e.key === "ArrowUp" ? 35 : e.key === "ArrowDown" ? -35 : 0;
      render();
    } else return;
    e.preventDefault();
  };
  render();
}

export { wireMap };
