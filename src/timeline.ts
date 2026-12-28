import { world } from "./catalog.ts";
import { heading, btn, safe } from "./ui.ts";
import chronology from "../content/chronology.json";

type EventRow = {
  id: string;
  year: number;
  endYear?: number;
  approx?: boolean;
  order: number;
  date: string;
  title: string;
  summary: string;
  links: string[][];
};
const groups = new Map<string, EventRow[]>();
const ordered: EventRow[] = [...chronology];
ordered.sort(
  (a, b) =>
    a.year - b.year ||
    (a.endYear ?? a.year) - (b.endYear ?? b.year) ||
    a.order - b.order,
);
for (const item of ordered) {
  const label =
    (item.approx ? "约 " : "") +
    item.year +
    (item.endYear ? "—" + item.endYear : "") +
    " 年";
  if (!groups.has(label)) groups.set(label, []);
  groups.get(label)!.push(item);
}
export function timeline(active?: string) {
  let index = 0;
  const rows = Array.from(
    groups,
    ([label, events]) =>
      `<section class="epoch"><h2 class="num">${label}</h2>${events
        .map((item) => {
          const current = active === item.id;
          return `<div class="event" data-side="${index++ % 2 ? "right" : "left"}" id="event-${item.id}">
 <small>${safe(item.date)}</small>
 <h3><a href="#world/${item.id}" ${current ? 'aria-current="location"' : ""}>${safe(item.title)} <span aria-hidden="true">#</span></a></h3>
 <p>${safe(item.summary)}</p>
 <div class="sources">${item.links.map(([route, title]) => btn(route, safe(title) + " ↗")).join("")}</div></div>`;
        })
        .join("")}</section>`,
  ).join("");
  return (
    heading(
      "Chronology",
      "共同年表",
      btn("read/" + world.id, "完整世界观　↗"),
    ) +
    `<p class="sub">点标题可定位事件，复制地址即可分享。年份区间仅表示事情发生在这段时期内。</p><div class="chronicle">${rows}</div>` +
    btn("toc/" + world.id, "世界观目录")
  );
}
