import { catalog, count, storyRoot } from "./catalog.ts";
import { heading, btn, safe, section } from "./ui.ts";
import entries from "../content/guide.json";

const stories = entries.map((item) => {
  const story = catalog.find(
    (c) => c.slug === item.slug && c.category === "stories",
  );
  if (!story) throw Error("Unknown guide story " + item.slug);
  return { ...item, ...story };
});
function guidedLink(id: number, label: string) {
  return `<a class="btn primary" data-guided href="#read/${id}">${safe(label)}　↗</a>`;
}
export function onward(id: number) {
  if (history.state?.guided !== id) return "";
  const index = stories.findIndex(
    (story) => storyRoot(story.id) === storyRoot(id),
  );
  if (index < 0) return "";
  const next = stories[index + 1];
  return next
    ? guidedLink(next.id, "下一篇 · " + next.title) + btn("guide", "阅读顺序")
    : btn("guide", "读完了 · 返回指南", "primary");
}
export function guide() {
  return (
    heading("Start here", "新读者指南") +
    '<p class="guide-intro">墨何是一头爱画鱼的老龙。墨鱼是只虎鲸，负责把老龙随手搁下的画一张张收好。听见谁喊「老墨」，多半是墨鱼在叫他。</p>' +
    section("Reading order", "建议阅读顺序") +
    '<p class="sub">先读相遇，再回头看更早的事。按这个顺序读，文末可以直接去下一篇。《同路》有两份稿件，选读一份就好。</p>' +
    '<ol class="guide-list">' +
    stories
      .map(
        ({ title, id, note, words }, i) =>
          `<li><div class="en">0${i + 1}　/　${count(id)}　·　约 ${Math.ceil(words / 450)} 分钟</div><h2>${safe(title)}</h2><p>${safe(note)}</p>${guidedLink(id, i ? "阅读这篇" : "从这里开始")}</li>`,
      )
      .join("") +
    "</ol>" +
    '<section class="guide-notes"><h2>《找到了》延伸阅读</h2><p>墨何忘了那一天，墨鱼却记得。想知道他为什么没有告诉老墨，可以先读墨鱼的档案，再回年表看这段经历发生在什么时候。</p>' +
    btn("read/1/44", "墨鱼的记录 ↗") +
    btn("world", "共同年表 ↗") +
    "</section>" +
    '<div class="actions">' +
    btn("glossary", "世界观词典") +
    btn("stories", "全部故事") +
    "</div>"
  );
}
