// Brings the content of a tile to new HTML in place. What stays keeps its element, so a bar or an arc can glide
// (CSS transitions) and the canvas and icon are not thrown away with every new value.

/** Elements whose content belongs to the card: the canvas is skipped, the icon and the trend keep their children. */
const OWN = ".ki, .gi, .kt";
const managed = (n) => !(n.nodeType === 3 ? !n.data.trim() : n.nodeName === "CANVAS");
const key = (n) => (n.nodeType === 1 ? `${n.nodeName}.${n.classList[0] || ""}` : n.nodeName);
const next = (n) => {
  while (n && !managed(n)) n = n.nextSibling;
  return n;
};

const sync = (from, to) => {
  for (const { name } of [...from.attributes]) if (!to.hasAttribute(name)) from.removeAttribute(name);
  for (const { name, value } of to.attributes) if (from.getAttribute(name) !== value) from.setAttribute(name, value);
  if (!from.matches(OWN)) children(from, to);
};

function children(target, source) {
  let cur = next(target.firstChild);
  for (const n of [...source.childNodes].filter(managed)) {
    let same = cur;
    while (same && key(same) !== key(n)) same = next(same.nextSibling);
    if (!same) {
      target.insertBefore(n, cur);
      continue;
    }
    while (cur !== same) {
      const gone = cur;
      cur = next(cur.nextSibling);
      gone.remove();
    }
    cur = next(same.nextSibling);
    if (n.nodeType === 1) sync(same, n);
    else if (same.data !== n.data) same.data = n.data;
  }
  while (cur) {
    const gone = cur;
    cur = next(cur.nextSibling);
    gone.remove();
  }
}

export const patch = (target, html) => {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  children(target, tpl.content);
};
