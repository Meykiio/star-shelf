// Star Shelf rendering: sidebar, page head, filters, table and cards.
(() => {
"use strict";
const SS = window.SS, { $, esc, ic, st, days, ago, kfmt } = SS;
const SHELF_IC = { sk: "sparkles", ag: "bot", llm: "cpu", media: "film", ui: "palette", code: "code", dev: "shield", data: "database", apps: "app", learn: "book" };
const SHELF_TONE = { sk: "plum", ag: "info", llm: "info", media: "warning", ui: "coral", code: "primary", dev: "coral", data: "info", apps: "primary", learn: "" };
const LANG = { TypeScript: "#3178c6", JavaScript: "#e3b341", Python: "#3572a5", Rust: "#dea584", Go: "#00add8", Swift: "#f05138", Kotlin: "#a97bff", Dart: "#00b4ab", PHP: "#4f5d95", Ruby: "#cc342d", "C++": "#f34b7d", Java: "#b07219", Shell: "#89e051", HTML: "#e34c26", CSS: "#663399", "C#": "#178600", Vue: "#41b883" };
const NEW_DAYS = 14, GEM_DAYS = 21, STALE_DAYS = 730;
SS.NEW_DAYS = NEW_DAYS;
SS.view = decodeURIComponent(location.hash.slice(1)) || "all";
SS.selected = new Set();
let gemSeed = Math.random();
SS.reshuffle = () => { gemSeed = Math.random(); gems(); };

/* ---------- Views and filters ---------- */
SS.viewDef = v => {
  const who = SS.isOwner ? "you" : SS.USER;
  if (v === "all") return { eyebrow: "Library", title: "All stars", purpose: `Every repo ${who} starred, sorted onto 10 shelves. Open one for details, tick several to send them to Claude.`, test: () => true };
  if (v === "new") return { eyebrow: "Library", title: "New", purpose: `Starred in the last ${NEW_DAYS} days.`, test: r => days(r.starred_at) <= NEW_DAYS };
  if (v === "untouched") return { eyebrow: "Library", title: "Never used", purpose: "No project tag and no note yet. Tag a repo the day you use it.", test: r => !SS.touched(r.name) };
  if (v === "tagged") return { eyebrow: "Library", title: "Tagged", purpose: "Repos linked to a project or with a note.", test: r => SS.touched(r.name) };
  if (v.startsWith("t:")) { const t = v.slice(2); return { eyebrow: "Project", title: t, purpose: `Repos tagged for ${t}.`, test: r => SS.tagsOf(r.name).includes(t), tag: t }; }
  if (SS.shelfName[v]) return { eyebrow: "Shelf", title: SS.shelfName[v], purpose: "Use when " + SS.shelfUse[v].charAt(0).toLowerCase() + SS.shelfUse[v].slice(1), test: r => SS.shelfOf(r) === v, shelf: v };
  return SS.viewDef("all");
};
const stale = r => r.archived || days(r.pushed_at) > STALE_DAYS;
SS.list = (opts = {}) => {
  const def = SS.viewDef(SS.view), words = $("#q").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const out = SS.repos.filter(r => def.test(r) && (opts.noLang || !st.lang || r.language === st.lang) && (!st.fresh || !stale(r)) && (!words.length || words.every(w =>
    [r.name, r.description, (r.topics || []).join(" "), r.language, st.notes[r.name], SS.tagsOf(r.name).join(" "), SS.shelfName[SS.shelfOf(r)]].join(" ").toLowerCase().includes(w))));
  const s = st.sort;
  return out.sort((a, b) => s === "popular" ? b.stars - a.stars : s === "active" ? new Date(b.pushed_at) - new Date(a.pushed_at)
    : s === "name" ? a.name.localeCompare(b.name) : new Date(b.starred_at) - new Date(a.starred_at));
};

/* ---------- Sidebar ---------- */
function nav() {
  const repos = SS.repos, count = test => repos.filter(test).length, v = SS.view;
  const item = (id, icon, label, n, extra = "") => `<li><a class="sb__item" href="#${encodeURIComponent(id)}"${v === id ? ' aria-current="page"' : ""}>${icon}<span>${esc(label)}</span>${extra}<small>${n}</small></a></li>`;
  const fresh = count(r => days(r.starred_at) <= NEW_DAYS), tags = SS.allTags();
  $("#nav").innerHTML =
    `<div class="sb__group"><ul class="sb__list">` + item("all", ic("house"), "All stars", repos.length) +
    item("new", ic("plus"), "New", fresh, fresh ? '<span class="dot" aria-hidden="true"></span>' : "") +
    item("untouched", ic("circle-dashed"), "Never used", count(r => !SS.touched(r.name))) +
    item("tagged", ic("tag"), "Tagged", count(r => SS.touched(r.name))) + `</ul></div>` +
    `<div class="sb__group"><div class="sb__label">Shelves</div><ul class="sb__list">` +
    CATS.map(([id, name]) => item(id, ic(SHELF_IC[id]), name, count(r => SS.shelfOf(r) === id))).join("") + `</ul></div>` +
    `<div class="sb__group"><div class="sb__label">Projects</div><ul class="sb__list">` +
    (tags.length ? tags.map(t => item("t:" + t, ic("folder"), t, count(r => SS.tagsOf(r.name).includes(t)))).join("")
      : `<li class="t-xs muted sb__hint">Open a repo and tag it with a project. Your projects show up here.</li>`) + `</ul></div>`;
}
function who() {
  $("#who").innerHTML = `<img class="avatar" src="https://github.com/${encodeURIComponent(SS.USER)}.png?size=64" alt="" width="28" height="28" loading="lazy">
    <span class="who__text"><span class="t-xs muted">${SS.isOwner ? "Shelf of" : "Viewing"}</span><b>@${esc(SS.USER)}</b></span>`;
}
SS.renderSync = () => {
  const s = SS.status, t = s.at ? ` · ${new Date(s.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "";
  const cap = s.capped ? ` <button class="linkbtn" type="button" data-token>Newest 1,000 only. Load all</button>` : "";
  $("#sync").innerHTML = (s.state === "ok" ? `<span class="pulse" aria-hidden="true"></span><span><b class="num">${SS.repos.length}</b>&nbsp;stars, synced${t}</span>` : `<span>${esc(s.text)}.</span>`)
    + (s.limit ? ` <button class="linkbtn" type="button" data-token>Add a free token</button>` : cap);
  $("#sync").dataset.state = s.state;
};

/* ---------- Rows ---------- */
const chipShelf = r => { const s = SS.shelfOf(r); return `<span class="chip chip--sm ${SHELF_TONE[s] ? "chip--" + SHELF_TONE[s] : ""}">${esc(SS.shelfName[s])}</span>`; };
const chipTags = n => SS.tagsOf(n).map(t => `<span class="chip chip--sm chip--outline">${esc(t)}</span>`).join("") + (st.notes[n] ? '<span class="chip chip--sm chip--plum">note</span>' : "");
const repoName = r => { const [o, n] = r.name.split("/"); return `<span>${esc(o)}/</span>${esc(n)}`; };
const langCell = r => r.language ? `<span class="lang" style="--lc:${LANG[r.language] || "var(--ccp-outline-hi)"}">${esc(r.language)}</span>` : `<span class="t-xs muted">-</span>`;
const updCell = r => `<span class="t-sm ${stale(r) ? "stale" : "muted"}">${r.archived ? "archived" : esc(ago(r.pushed_at))}</span>`;
const pick = r => `<input type="checkbox" data-pick aria-label="Select ${esc(r.name)}"${SS.selected.has(r.name) ? " checked" : ""}>`;
function table(rows, showShelf) {
  return `<div class="tbl"><table><thead><tr>
    <th class="c-check"><input type="checkbox" id="all-check" aria-label="Select all shown"${rows.length && rows.every(r => SS.selected.has(r.name)) ? " checked" : ""}></th>
    <th>Repository</th><th class="c-lang">Language</th><th class="c-stars end">Stars</th><th class="c-upd">Updated</th>${showShelf ? '<th class="c-shelf">Shelf</th>' : ""}
  </tr></thead><tbody>` + rows.map(r => `<tr data-n="${esc(r.name)}" tabindex="0"${SS.selected.has(r.name) ? " data-selected" : ""}>
    <td class="c-check">${pick(r)}</td>
    <td><div class="repo"><a class="repo__name" href="${esc(r.url)}" data-open>${repoName(r)}</a><span class="repo__desc">${esc(r.description || "No description")}</span>${SS.touched(r.name) ? `<div class="repo__tags">${chipTags(r.name)}</div>` : ""}</div></td>
    <td class="c-lang">${langCell(r)}</td><td class="c-stars end"><span class="num t-sm">${kfmt(r.stars)}</span></td>
    <td class="c-upd">${updCell(r)}</td>${showShelf ? `<td class="c-shelf">${chipShelf(r)}</td>` : ""}</tr>`).join("") + `</tbody></table></div>`;
}
function card(r, showShelf = true) {
  return `<article class="rcard" data-n="${esc(r.name)}" tabindex="0"${SS.selected.has(r.name) ? " data-selected" : ""}>
    <div class="rcard__top"><div class="repo"><a class="repo__name" href="${esc(r.url)}" data-open>${repoName(r)}</a></div><label class="hit" title="Select">${pick(r)}</label></div>
    <p>${esc(r.description || "No description")}</p>${SS.touched(r.name) ? `<div class="repo__tags">${chipTags(r.name)}</div>` : ""}
    <div class="rcard__meta"><span class="stars">${ic("star")}<span class="num">${kfmt(r.stars)}</span></span>${langCell(r)}${updCell(r)}${showShelf ? chipShelf(r) : ""}</div></article>`;
}
function gems() {
  const box = $("#gems");
  if (SS.view !== "all" || $("#q").value || st.lang) { box.hidden = true; return; }
  const pool = SS.repos.filter(r => !SS.touched(r.name) && days(r.starred_at) > GEM_DAYS && !stale(r));
  if (pool.length < 3) { box.hidden = true; return; }
  let x = gemSeed * 233280; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  $("#gems-list").innerHTML = [...pool].sort(() => rnd() - 0.5).slice(0, 3).map(r => card(r)).join("");
  box.hidden = false;
}
function langs() {
  const n = {}; for (const r of SS.list({ noLang: true })) if (r.language) n[r.language] = (n[r.language] || 0) + 1;
  const top = Object.entries(n).sort((a, b) => b[1] - a[1]);
  if (st.lang && !n[st.lang]) top.unshift([st.lang, 0]);
  $("#lang").innerHTML = `<option value="">Any language</option>` + top.map(([l, c]) => `<option value="${esc(l)}"${l === st.lang ? " selected" : ""}>${esc(l)} (${c})</option>`).join("");
}
function hello() {
  const show = !SS.load("ss-hello-off", false) && SS.repos.length > 0;
  $("#hello").hidden = !show;
  if (show) $("#hello-t").textContent = SS.isOwner ? "Sort your own GitHub stars like this" : `You're viewing @${SS.USER}'s stars`;
}

/* ---------- Page ---------- */
SS.render = () => {
  const def = SS.viewDef(SS.view), rows = SS.list(), q = $("#q").value;
  nav(); who(); SS.renderSync(); hello(); langs();
  $("#eyebrow").textContent = def.eyebrow; $("#title").textContent = def.title; $("#purpose").textContent = def.purpose;
  $("#count").textContent = rows.length;
  const ll = $("#listlink"), slug = SS.isOwner && def.shelf && LIST_SLUG[def.shelf];
  ll.hidden = !slug; if (slug) ll.href = `https://github.com/stars/${SS.USER}/lists/${slug}`;
  $("#sort").value = st.sort; $("#fresh").setAttribute("aria-pressed", String(!!st.fresh));
  document.title = `${def.title} · @${SS.USER} · Star Shelf`;
  gems();
  const loading = !SS.repos.length && (SS.status.state === "loading" || SS.status.state === "syncing");
  $("#results").innerHTML = loading ? `<div class="skel">${'<div class="skeleton"></div>'.repeat(6)}</div>`
    : !rows.length ? "" : st.layout === "table" ? table(rows, !def.shelf) : `<div class="cards">${rows.map(r => card(r, !def.shelf)).join("")}</div>`;
  const empty = !loading && !rows.length, missing = SS.status.state === "missing" || (SS.status.state === "error" && !SS.repos.length);
  $("#empty").hidden = !empty;
  $("#empty-h").textContent = missing ? "Can't load these stars" : !SS.repos.length ? "No stars yet" : "Nothing here";
  $("#empty-t").textContent = missing ? SS.status.text + "." : !SS.repos.length ? `@${SS.USER} hasn't starred any public repo.`
    : q ? `No repo matches "${q}" here.` : st.lang || st.fresh ? "No repo matches these filters." : SS.view === "new" ? "Nothing starred in the last two weeks." : "This list is empty for now.";
  $("#clear-q").hidden = !(q || st.lang || st.fresh);
  $("#empty-switch").hidden = !missing;
  $("#empty-token").hidden = !(SS.status.limit && !SS.repos.length);
  $("#selbar").hidden = !SS.selected.size; $("#sel-n").textContent = SS.selected.size;
  SS.segState("#layout", st.layout, "layout");
};
SS.segState = (sel, val, key) => {
  const seg = $(sel); SS.$$(".seg__item", seg).forEach(b => b.setAttribute("aria-checked", String(b.dataset[key] === val)));
  const on = $('.seg__item[aria-checked="true"]', seg), th = $(".seg__thumb", seg);
  if (on && th && on.offsetWidth) { th.style.width = on.offsetWidth + "px"; th.style.transform = `translateX(${on.offsetLeft}px)`; }
};
})();
