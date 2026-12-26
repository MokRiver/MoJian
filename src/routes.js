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
  return m &&
    catalog[m[1]] &&
    (m[2] === undefined || +m[2] < catalog[m[1]].length)
    ? s
    : "home";
}

export { navigation, valid };
