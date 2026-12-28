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
        .setAttribute(
          "aria-label",
          "展开曲池别院地图，地图背景未加载，地点链接仍可用",
        );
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
  const explorer = document.querySelector<HTMLDialogElement>("#mapExplorer")!;
  const atlas = $(".atlas")!;
  const header = explorer.querySelector("header")!;

  let closing = false;
  let origin: DOMRect;
  function reveal(reverse: boolean) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const center =
      origin.left +
      origin.width / 2 +
      "px " +
      (origin.top + origin.height / 2) +
      "px";
    return explorer.animate(
      [
        {
          clipPath: "circle(" + origin.width / 2 + "px at " + center + ")",
          opacity: 0.4,
        },
        { clipPath: "circle(150vmax at " + center + ")", opacity: 1 },
      ],
      {
        duration: reverse ? 260 : 410,
        direction: reverse ? "reverse" : "normal",
        easing: "cubic-bezier(.4,0,.2,1)",
      },
    );
  }
  function resetPointers() {
    points.clear();
    moved = false;
    d.classList.remove("drag");
  }
  function expand() {
    if (explorer.open) return;
    origin = d.getBoundingClientRect();
    atlas.style.minHeight = atlas.offsetHeight + "px";
    resetPointers();
    d.classList.add("exploring");
    layer.inert = false;
    d.setAttribute("role", "group");
    d.setAttribute("aria-label", "曲池别院地图，方向键移动，加减键缩放");
    d.removeAttribute("aria-haspopup");
    d.removeAttribute("aria-controls");
    header.after(d);

    explorer.showModal();
    render();
    d.focus({ preventScroll: true });
    reveal(false);
  }
  async function collapse() {
    if (closing || !explorer.open) return;
    closing = true;
    explorer.getAnimations().forEach((a) => a.cancel());
    const animation = reveal(true);
    if (animation) await animation.finished.catch(() => {});
    explorer.close();
    resetPointers();
    d.classList.remove("exploring");
    layer.inert = true;
    layer.removeAttribute("style");
    d.setAttribute("role", "button");
    d.setAttribute("aria-label", "展开曲池别院地图");
    d.setAttribute("aria-haspopup", "dialog");
    d.setAttribute("aria-controls", "mapExplorer");
    atlas.prepend(d);
    atlas.style.minHeight = "";
    closing = false;
    if (atlas.isConnected) d.focus({ preventScroll: true });
  }
  toggle.onclick = collapse;
  explorer.oncancel = (e) => {
    e.preventDefault();
    collapse();
  };
  d.onclick = expand;
  const pos = (e: MouseEvent): [number, number] => {
    let r = d.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  // Keep the same geographic center when switching between circle and widescreen.
  let size = 0;
  function render() {
    if (!explorer.open) return;
    const width = d.clientWidth,
      height = d.clientHeight;
    const side = Math.min(width, height);
    if (!side) return;
    if (!size) {
      x = (width - side) / 2;
      y = (height - side) / 2;
    } else if (size !== side) {
      x = width / 2 + ((x - lastWidth / 2) * side) / size;
      y = height / 2 + ((y - lastHeight / 2) * side) / size;
    } else {
      x += (width - lastWidth) / 2;
      y += (height - lastHeight) / 2;
    }
    size = side;
    lastWidth = width;
    lastHeight = height;
    layer.style.width = layer.style.height = side + "px";
    const clamp = (v: number, span: number) => {
      const margin = Math.max(side * 0.28, side * z - span / 2);
      const center = (span - side * z) / 2;
      return center + Math.max(-margin, Math.min(margin, v - center));
    };
    x = clamp(x, width);
    y = clamp(y, height);
    layer.style.transform =
      "translate(" + x + "px," + y + "px) scale(" + z + ")";
    layer.style.setProperty("--inv", String(1 / z));
    $("#zoomVal")!.textContent = Math.round(z * 100) + "%";
  }
  let lastWidth = 0,
    lastHeight = 0;
  function zoom(f: number, a = d.clientWidth / 2, b = d.clientHeight / 2) {
    let next = Math.min(5, Math.max(1, z * f));
    x = a - ((a - x) * next) / z;
    y = b - ((b - y) * next) / z;
    z = next;
    render();
  }
  d.onwheel = (e) => {
    if (
      !explorer.open ||
      (z === 1 && e.deltaY > 0) ||
      (z === 5 && e.deltaY < 0)
    )
      return;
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
    if (!explorer.open) return;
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
    if (
      explorer.open &&
      e.target instanceof Element &&
      !e.target.closest("a,button")
    )
      zoom(z >= 5 ? 0.2 : 1.5, ...pos(e));
  };
  if (typeof ResizeObserver !== "undefined") {
    window.inkObserver?.disconnect();
    window.inkObserver = new ResizeObserver(render);
    window.inkObserver.observe(d);
  }
  const act = (v: string) => {
    if (v === "0") {
      resetPointers();
      x = (d.clientWidth - size) / 2;
      y = (d.clientHeight - size) / 2;
      z = 1;
      render();
    } else zoom(v === "+" ? 1.25 : 0.8);
  };
  document
    .querySelectorAll<HTMLButtonElement>("[data-zoom]")
    .forEach((b) => (b.onclick = () => act(b.dataset.zoom!)));
  d.onkeydown = (e) => {
    if (!explorer.open) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        expand();
      }
      return;
    }
    if (["+", "-", "=", "0"].includes(e.key)) act(e.key === "=" ? "+" : e.key);
    else if (e.key.startsWith("Arrow")) {
      x += e.key === "ArrowLeft" ? 35 : e.key === "ArrowRight" ? -35 : 0;
      y += e.key === "ArrowUp" ? 35 : e.key === "ArrowDown" ? -35 : 0;
      render();
    } else return;
    e.preventDefault();
  };
}

export { wireMap };
