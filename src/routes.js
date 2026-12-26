import { catalog } from "./catalog.js";
const navigation = { active: "", previous: "" };
function valid(s) {
  if (
    /^(home|updates|group\/(people|world)|people|orca|world|stories|files|settings|search|saved|toc\/[012])$/.test(
      s,
    )
  )
    return s;
  const m = /^read\/(0|[1-9]\d{0,5})(?:\/(0|[1-9]\d{0,6}))?$/.exec(s);
  if (m && catalog[m[1]] && +m[1] > 2 && m[2] === "0") return "read/" + m[1];
  return m &&
    catalog[m[1]] &&
    (m[2] === undefined || catalog[m[1]].parts.includes(+m[2]))
    ? s
    : "home";
}

export { navigation, valid };
