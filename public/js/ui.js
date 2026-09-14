export const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const e = escapeHtml;
export const icons = {
  star: '<path d="m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4L5.8 21l1.2-7-5-4.5 7-1Z"/>',
  circle: '<circle cx="12" cy="12" r="8.5"/>',
  heart:
    '<path d="M12 21S1.5 14.3 1.5 7.8C1.5 1.8 9 1 12 6c3-5 10.5-4.2 10.5 1.8C22.5 14.3 12 21 12 21Z"/>',
  leaf: '<path d="M21 2C9 1 1 7 3 15c2 8 14 9 18-13Z"/><path d="M5 20 17 7" fill="none" stroke="var(--paper)" stroke-width="1.5"/>',
  book: '<path d="M3 4c4-1 7 0 9 2 2-2 5-3 9-2v16c-4-1-7 0-9 2-2-2-5-3-9-2V4Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 6v16" fill="none" stroke="currentColor" stroke-width="1.8"/>',
};
export function icon(name, cls = "") {
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.star}</svg>`;
}
export function brand() {
  return `<a class="brand" href="/" aria-label="Akidz home"><span class="wordmark" aria-hidden="true"><b>A</b><b>K</b><b>i</b><b>D</b><b>Z</b><i>✦</i></span><span class="brand-sub">DEVICE DAY</span></a>`;
}
export function teamMark(team) {
  return `<span class="team-mark" style="--team:${team.color}">${icon(team.symbol)}</span>`;
}
export function button(text, action, cls = "", attrs = "") {
  return `<button class="button ${cls}" data-action="${action}" ${attrs}>${text}</button>`;
}
export function header(extra = "") {
  return `<header class="site-header" data-key="header">${brand()}<nav>${extra}</nav></header>`;
}
export function stateLabel(s) {
  return s.status === "lobby"
    ? "Gathering our teams"
    : {
        story: "Listen & discover",
        discuss: "Team discussion",
        closed: "Answers closed",
        reveal: "Sharing our ideas",
        takeaway: "What we discovered",
        complete: "Story complete",
      }[s.phase] || "";
}
export function progress(content, active, compact = false) {
  return `<ol class="journey ${compact ? "compact" : ""}" aria-label="Learning journey">${content.chapters.map((c) => `<li class="${c.id === active ? "current" : c.id < active ? "done" : ""}"><span class="journey-dot">${c.id < active ? "✓" : c.id}</span><span>${e(c.label)}</span></li>`).join("")}</ol>`;
}
export function responseParts(answer = {}) {
  const out = [];
  for (const [key, raw] of Object.entries(answer)) {
    let text = "";
    for (const w of String(raw).split(/\s+/))
      for (let i = 0; i < w.length; i += 120) {
        const part = w.slice(i, i + 120);
        if (text.length + part.length + 1 > 210) {
          out.push({ key, text });
          text = "";
        }
        text += (text ? " " : "") + part;
      }
    if (text) out.push({ key, text });
  }
  return out;
}
export function answerHtml(answer = {}) {
  return Object.entries(answer)
    .map(
      ([k, v]) =>
        `<div class="answer-field"><span class="eyebrow">${e({ choice: "Our choice", reason: "Our thinking", action: "Our action", words: "Our words", answer: "Our contribution" }[k] || k)}</span><p>${e(v)}</p></div>`,
    )
    .join("");
}
export function dateLabel(value) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
// Minimal keyed reconciliation: poll updates retain DOM identity, focus and open details.
export function renderInto(root, html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  function key(n) {
    return n.nodeType === 1 ? n.getAttribute("data-key") : null;
  }
  function same(a, b) {
    return (
      a.nodeType === b.nodeType &&
      (a.nodeType !== 1 || a.tagName === b.tagName) &&
      key(a) === key(b)
    );
  }
  function update(old, fresh) {
    if (old.nodeType === 3) {
      if (old.textContent !== fresh.textContent)
        old.textContent = fresh.textContent;
      return;
    }
    if (old.nodeType !== 1) return;
    for (const attr of [...old.attributes])
      if (
        !fresh.hasAttribute(attr.name) &&
        !(old.tagName === "DETAILS" && attr.name === "open")
      )
        old.removeAttribute(attr.name);
    for (const attr of fresh.attributes)
      if (old.getAttribute(attr.name) !== attr.value)
        old.setAttribute(attr.name, attr.value);
    if (old instanceof HTMLInputElement) {
      if (document.activeElement !== old && old.value !== fresh.value)
        old.value = fresh.value;
      if (["radio", "checkbox"].includes(old.type)) old.checked = fresh.checked;
      return;
    }
    if (old instanceof HTMLTextAreaElement) {
      if (document.activeElement !== old && old.value !== fresh.value)
        old.value = fresh.value;
      return;
    }
    if (!old.hasAttribute("data-preserve")) sync(old, fresh);
  }
  function sync(old, fresh) {
    let cursor = old.firstChild;
    for (const n of [...fresh.childNodes]) {
      let candidate = cursor;
      if (key(n))
        candidate = [...old.childNodes].find((c) => key(c) === key(n));
      if (candidate && same(candidate, n)) {
        if (candidate !== cursor) old.insertBefore(candidate, cursor);
        update(candidate, n);
        cursor = candidate.nextSibling;
      } else {
        const node = n.cloneNode(true);
        old.insertBefore(node, cursor);
      }
    }
    while (cursor) {
      const next = cursor.nextSibling;
      old.removeChild(cursor);
      cursor = next;
    }
  }
  sync(root, template.content);
}
