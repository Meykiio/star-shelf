(() => {
"use strict";
const USER = "Meykiio";
const KEY = "starshelf:v2", CACHE = "starshelf:cache2";
const PROJECTS = ["Dirbrk", "JOAT store", "Motif Studio", "MOTION.md", "Video skill", "Digitized", "Yuno", "Portfolio", "Try", "Content idea", "Share"];
const SHELF_IC = { sk: "sparkles", ag: "bot", ui: "palette", bd: "layers", ce: "clapper", dz: "flag", rd: "search", le: "book" };
const SHELF_TONE = { sk: "plum", ag: "info", ui: "coral", bd: "primary", ce: "warning", dz: "primary", rd: "info", le: "" };
const LANG = { TypeScript: "#3178c6", JavaScript: "#e3b341", Python: "#3572a5", Rust: "#dea584", Go: "#00add8", Swift: "#f05138", Kotlin: "#a97bff", Dart: "#00b4ab", PHP: "#4f5d95", Ruby: "#cc342d", "C++": "#f34b7d", Java: "#b07219", Shell: "#89e051", HTML: "#e34c26", CSS: "#663399" };
const NEW_DAYS = 14, GEM_DAYS = 21;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ic = (n, c = "") => `<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const days = iso => (Date.now() - new Date(iso)) / 864e5;
const ago = iso => { const d = days(iso); return d < 1 ? "today" : d < 2 ? "yesterday" : d < 45 ? Math.round(d) + "d ago" : d < 600 ? Math.round(d / 30) + "mo ago" : (d / 365).toFixed(1) + "y ago"; };
const kfmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 1e4 ? 0 : 1) + "k" : String(n);

const st = Object.assign({ tags: {}, notes: {}, cat: {}, layout: matchMedia("(max-width: 899px)").matches ? "cards" : "table", sort: "starred" }, load(KEY, {}));
const persist = () => save(KEY, st);
const shelfName = Object.fromEntries(CATS.map(c => [c[0], c[1]])), shelfUse = Object.fromEntries(CATS.map(c => [c[0], c[2]]));
const fixed = {};
for (const [k, list] of Object.entries(MAP)) for (const n of list.split(/\s+/).filter(Boolean)) fixed[n.toLowerCase()] = k;
const guess = r => (RULES.find(([, re]) => re.test([r.name, r.description, (r.topics || []).join(" ")].join(" "))) || ["le"])[0];
const shelfOf = r => st.cat[r.name] || fixed[r.name.toLowerCase()] || r.shelf || guess(r);
const tagsOf = n => st.tags[n] || [];
const touched = n => tagsOf(n).length > 0 || !!st.notes[n];

let repos = [], view = location.hash.slice(1) || "all", selected = new Set(), openName = null, gemSeed = Math.random();

/* ---------- Data: catalog first (instant), then GitHub live ---------- */
const fromApi = s => ({ name: s.repo.full_name, url: s.repo.html_url, description: s.repo.description || "", language: s.repo.language, stars: s.repo.stargazers_count,
  pushed_at: s.repo.pushed_at, starred_at: s.starred_at, archived: s.repo.archived, topics: s.repo.topics || [], license: s.repo.license?.spdx_id || null, homepage: s.repo.homepage || "" });
function setSync(t) { $("#sync").innerHTML = t; }
async function boot() {
  const cached = load(CACHE, null);
  if (cached?.repos?.length) { repos = cached.repos; render(); }
  try {
    const r = await fetch("stars.json", { cache: "no-store" });
    if (r.ok) { const j = await r.json(); if (!repos.length || !cached) { repos = j.repos; render(); } }
  } catch {}
  sync();
}
async function sync() {
  setSync("Syncing with GitHub…");
  try {
    let all = [];
    for (let p = 1; p < 40; p++) {
      const r = await fetch(`https://api.github.com/users/${USER}/starred?per_page=100&page=${p}`, { headers: { Accept: "application/vnd.github.star+json" } });
      if (!r.ok) throw new Error(r.status === 403 ? "GitHub limit reached, try in an hour" : "GitHub error " + r.status);
      const j = await r.json(); all = all.concat(j); if (j.length < 100) break;
    }
    repos = all.map(fromApi);
    save(CACHE, { at: Date.now(), repos });
    setSync(`<b class="num">${repos.length}</b> stars · synced ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
  } catch (e) {
    setSync(`${esc(e.message)}. Showing the last copy.`);
  }
  render();
}

/* ---------- Views ---------- */
function viewDef(v) {
  if (v === "all") return { eyebrow: "Library", title: "All stars", purpose: "Everything you starred. Open a repo for details, tick several to send them to Claude.", test: () => true };
  if (v === "new") return { eyebrow: "Library", title: "New", purpose: `Starred in the last ${NEW_DAYS} days.`, test: r => days(r.starred_at) <= NEW_DAYS };
  if (v === "untouched") return { eyebrow: "Library", title: "Never used", purpose: "No tag and no note yet. Tag one with a project the day you use it.", test: r => !touched(r.name) };
  if (v === "tagged") return { eyebrow: "Library", title: "Tagged", purpose: "Repos you already linked to a project or wrote a note on.", test: r => touched(r.name) };
  if (v.startsWith("t:")) { const t = decodeURIComponent(v.slice(2)); return { eyebrow: "Project", title: t, purpose: `Repos you tagged for ${t}.`, test: r => tagsOf(r.name).includes(t), tag: t }; }
  if (shelfName[v]) return { eyebrow: "Shelf", title: shelfName[v], purpose: "Use when: " + shelfUse[v], test: r => shelfOf(r) === v, shelf: v };
  return viewDef("all");
}
function list() {
  const def = viewDef(view), q = $("#q").value.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const out = repos.filter(r => def.test(r) && (!words.length || words.every(w =>
    [r.name, r.description, (r.topics || []).join(" "), r.language, st.notes[r.name], tagsOf(r.name).join(" "), shelfName[shelfOf(r)]].join(" ").toLowerCase().includes(w))));
  const s = st.sort;
  return out.sort((a, b) => s === "popular" ? b.stars - a.stars : s === "active" ? new Date(b.pushed_at) - new Date(a.pushed_at)
    : s === "name" ? a.name.localeCompare(b.name) : new Date(b.starred_at) - new Date(a.starred_at));
}

/* ---------- Render ---------- */
function nav() {
  const count = test => repos.filter(test).length;
  const item = (id, icon, label, n, extra = "") => `<li><a class="sb__item" href="#${esc(id)}"${view === id ? ' aria-current="page"' : ""}>${icon}<span>${esc(label)}</span>${extra}<small>${n}</small></a></li>`;
  const usedTags = [...new Set(Object.values(st.tags).flat())].sort((a, b) => a.localeCompare(b));
  $("#nav").innerHTML =
    `<div class="sb__group"><ul class="sb__list">` +
    item("all", ic("house"), "All stars", repos.length) +
    item("new", ic("plus"), "New", count(r => days(r.starred_at) <= NEW_DAYS), count(r => days(r.starred_at) <= NEW_DAYS) ? '<span class="dot" aria-hidden="true"></span>' : "") +
    item("untouched", ic("circle-dashed"), "Never used", count(r => !touched(r.name))) +
    item("tagged", ic("tag"), "Tagged", count(r => touched(r.name))) + `</ul></div>` +
    `<div class="sb__group"><div class="sb__label">Shelves</div><ul class="sb__list">` +
    CATS.map(([id, name]) => item(id, ic(SHELF_IC[id]), name, count(r => shelfOf(r) === id))).join("") + `</ul></div>` +
    `<div class="sb__group"><div class="sb__label">Projects</div><ul class="sb__list">` +
    (usedTags.length ? usedTags.map(t => item("t:" + encodeURIComponent(t), ic("folder"), t, count(r => tagsOf(r.name).includes(t)))).join("")
      : `<li class="t-xs muted" style="padding:0.25rem 0.75rem 0">Tag a repo with a project and it shows up here.</li>`) + `</ul></div>`;
}
function shelfChip(r) { const s = shelfOf(r); return `<span class="chip chip--sm ${SHELF_TONE[s] ? "chip--" + SHELF_TONE[s] : ""}">${esc(shelfName[s])}</span>`; }
function tagChips(n) { return tagsOf(n).map(t => `<span class="chip chip--sm chip--outline">${esc(t)}</span>`).join(""); }
function repoName(r) { const [o, n] = r.name.split("/"); return `<span>${esc(o)}/</span>${esc(n)}`; }
function langCell(r) { return r.language ? `<span class="lang" style="--lc:${LANG[r.language] || "var(--ccp-outline-hi)"}">${esc(r.language)}</span>` : `<span class="t-xs muted">-</span>`; }
function updCell(r) { const d = days(r.pushed_at); return `<span class="t-sm ${d > 365 || r.archived ? "stale" : "muted"}">${r.archived ? "archived" : esc(ago(r.pushed_at))}</span>`; }

function table(rows, showShelf) {
  return `<div class="tbl"><table><thead><tr>
    <th class="c-check"><input type="checkbox" id="all-check" aria-label="Select all shown"${rows.length && rows.every(r => selected.has(r.name)) ? " checked" : ""}></th>
    <th>Repository</th><th class="c-lang">Language</th><th class="c-stars end">Stars</th><th class="c-upd">Updated</th>${showShelf ? '<th class="c-shelf">Shelf</th>' : ""}
  </tr></thead><tbody>` + rows.map(r => `<tr data-n="${esc(r.name)}"${selected.has(r.name) ? " data-selected" : ""}>
    <td class="c-check"><input type="checkbox" data-pick aria-label="Select ${esc(r.name)}"${selected.has(r.name) ? " checked" : ""}></td>
    <td><div class="repo"><a class="repo__name" href="${esc(r.url)}" data-open>${repoName(r)}</a><span class="repo__desc">${esc(r.description || "No description")}</span>${touched(r.name) ? `<div class="repo__tags">${tagChips(r.name)}${st.notes[r.name] ? '<span class="chip chip--sm chip--plum">note</span>' : ""}</div>` : ""}</div></td>
    <td class="c-lang">${langCell(r)}</td>
    <td class="c-stars end"><span class="num t-sm">${kfmt(r.stars)}</span></td>
    <td class="c-upd">${updCell(r)}</td>${showShelf ? `<td class="c-shelf">${shelfChip(r)}</td>` : ""}
  </tr>`).join("") + `</tbody></table></div>`;
}
function card(r, showShelf = true) {
  return `<article class="rcard" data-n="${esc(r.name)}"${selected.has(r.name) ? " data-selected" : ""}>
    <div class="rcard__top"><div class="repo"><a class="repo__name" href="${esc(r.url)}" data-open>${repoName(r)}</a></div>
    <label class="hit" title="Select"><input type="checkbox" data-pick aria-label="Select ${esc(r.name)}"${selected.has(r.name) ? " checked" : ""}></label></div>
    <p>${esc(r.description || "No description")}</p>
    ${touched(r.name) ? `<div class="repo__tags">${tagChips(r.name)}</div>` : ""}
    <div class="rcard__meta"><span class="stars">${ic("star")}<span class="num">${kfmt(r.stars)}</span></span>${langCell(r)}${updCell(r)}${showShelf ? shelfChip(r) : ""}</div>
  </article>`;
}
function gems() {
  const box = $("#gems");
  if (view !== "all" || $("#q").value) { box.hidden = true; return; }
  const pool = repos.filter(r => !touched(r.name) && days(r.starred_at) > GEM_DAYS && !r.archived);
  if (pool.length < 3) { box.hidden = true; return; }
  let x = gemSeed; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const pick = [...pool].sort(() => rnd() - 0.5).slice(0, 3);
  $("#gems-list").innerHTML = pick.map(r => card(r)).join("");
  box.hidden = false;
}
function render() {
  const def = viewDef(view), rows = list();
  nav();
  $("#eyebrow").textContent = def.eyebrow; $("#title").textContent = def.title; $("#purpose").textContent = def.purpose;
  $("#count").textContent = rows.length;
  const ll = $("#listlink"); ll.hidden = !def.shelf; if (def.shelf) ll.href = `https://github.com/stars/${USER}/lists/${LIST_SLUG[def.shelf]}`;
  $("#sort").value = st.sort;
  document.title = def.title + " · Star Shelf";
  gems();
  const showShelf = !def.shelf;
  $("#results").innerHTML = !repos.length ? `<div class="stack" style="display:grid;gap:.75rem">${'<div class="skeleton" style="height:3.5rem"></div>'.repeat(6)}</div>`
    : !rows.length ? "" : st.layout === "table" ? table(rows, showShelf) : `<div class="cards">${rows.map(r => card(r, showShelf)).join("")}</div>`;
  $("#empty").hidden = !repos.length || rows.length > 0;
  $("#empty-t").textContent = $("#q").value ? `No repo matches "${$("#q").value}" here.` : view === "new" ? "Nothing starred in the last two weeks." : "This list is empty for now.";
  $("#clear-q").hidden = !$("#q").value;
  selbar();
  segState("#layout", st.layout, "layout");
}

/* ---------- Selection ---------- */
function selbar() {
  $("#selbar").hidden = !selected.size;
  $("#sel-n").textContent = selected.size;
}
function toggle(n, on) { on ?? !selected.has(n) ? selected.add(n) : selected.delete(n); }

/* ---------- Detail panel ---------- */
const sheet = $("#sheet");
let opener = null;
function openSheet(n) {
  const r = repos.find(x => x.name === n); if (!r) return;
  openName = n; opener = document.activeElement;
  const s = shelfOf(r);
  $("#d-shelf").textContent = shelfName[s]; $("#d-name").textContent = r.name; $("#d-desc").textContent = r.description || "No description";
  $("#d-open").href = r.url;
  const used = [...new Set([...PROJECTS, ...Object.values(st.tags).flat()])].filter(t => !tagsOf(n).includes(t));
  $("#d-body").innerHTML = `
    <dl class="facts">
      <div class="fact"><dt>Stars</dt><dd>${kfmt(r.stars)}</dd></div>
      <div class="fact"><dt>Last update</dt><dd class="${days(r.pushed_at) > 365 ? "stale" : ""}">${r.archived ? "Archived" : esc(ago(r.pushed_at))}</dd></div>
      <div class="fact"><dt>You starred it</dt><dd>${esc(ago(r.starred_at))}</dd></div>
      <div class="fact"><dt>Language · licence</dt><dd style="font-size:.875rem;font-family:var(--font-stack-body)">${esc(r.language || "None")} · ${esc(r.license || "None")}</dd></div>
    </dl>
    ${r.topics?.length ? `<div class="field"><span class="label">Topics</span><div class="row">${r.topics.slice(0, 12).map(t => `<span class="chip chip--sm">${esc(t)}</span>`).join("")}</div></div>` : ""}
    <div class="field"><label class="label" for="d-tag">Projects and tags</label>
      <div class="taginput">${tagsOf(n).map(t => `<span class="chip chip--outline">${esc(t)}<button class="chip__x" type="button" data-untag="${esc(t)}" aria-label="Remove ${esc(t)}">${ic("x")}</button></span>`).join("")}
      <input id="d-tag" placeholder="${tagsOf(n).length ? "Add another" : "Add a project, press Enter"}" list="projects" autocomplete="off"></div>
      <div class="suggest">${used.slice(0, 8).map(t => `<button type="button" class="chip chip--sm chip--outline" data-addtag="${esc(t)}">${ic("plus")}${esc(t)}</button>`).join("")}</div>
    </div>
    <div class="field"><label class="label" for="d-note">Note to self</label><textarea class="input" id="d-note" rows="3" placeholder="Why you starred it, where it fits">${esc(st.notes[n] || "")}</textarea><p class="t-xs muted">Saved as you type.</p></div>
    <div class="field"><label class="label" for="d-cat">Shelf</label><select class="select" id="d-cat">${CATS.map(([id, nm]) => `<option value="${id}"${id === s ? " selected" : ""}>${esc(nm)}</option>`).join("")}</select></div>
    <div class="row"><button class="btn btn--ghost btn--sm" type="button" id="d-copy">${ic("copy")}Copy link</button><a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(r.name + ": " + r.url)}">${ic("message")}WhatsApp</a></div>`;
  sheet.classList.add("is-open"); sheet.setAttribute("aria-hidden", "false");
  setTimeout(() => $(".dialog__close", sheet).focus(), 60);
}
function closeSheet() { sheet.classList.remove("is-open"); sheet.setAttribute("aria-hidden", "true"); openName = null; opener?.focus?.(); render(); }
function addTag(n, t) { t = t.trim(); if (!t) return; st.tags[n] = [...new Set([...tagsOf(n), t])]; persist(); }
function removeTag(n, t) { st.tags[n] = tagsOf(n).filter(x => x !== t); if (!st.tags[n].length) delete st.tags[n]; persist(); }

/* ---------- Send to Claude ---------- */
const sendDlg = $("#send");
let sendNames = [];
const ASK = {
  research: "Research each repo using current sources: what it does, how mature and maintained it is, its licence, and whether it fits my project. Give a verdict per repo (use it, maybe, skip) and how I would plug it in.",
  build: "Use these repos as references or dependencies in my next build. Read their current README and docs first, then tell me exactly how to integrate them and write the prompt I should give my coding agent.",
  compare: "Compare these repos for my use case and pick one. Show only the trade-offs that matter, then give me your pick and the first step.",
  content: "Turn these into a short-form video idea for my mostly Algerian audience: a hook in Darija, what to show on screen as proof, and why it saves or makes them money."
};
function buildPrompt() {
  const proj = $("#s-proj").value.trim(), mode = $('input[name="mode"]:checked').value;
  const items = sendNames.map(n => repos.find(r => r.name === n)).filter(Boolean)
    .map(r => `- ${r.name} (${r.url}): ${r.description || "no description"}${st.notes[r.name] ? ` | My note: ${st.notes[r.name]}` : ""}`).join("\n");
  return `${proj ? `I'm working on my project "${proj}".` : "I'm working on one of my projects."} These are GitHub repos I starred:\n${items}\n\n${ASK[mode]}`;
}
function refreshPrompt() { $("#s-prompt").value = buildPrompt(); syncOpen(); }
function syncOpen() { $("#s-open").href = "https://claude.ai/new?q=" + encodeURIComponent($("#s-prompt").value); }
function openSend(names) {
  sendNames = names;
  $("#send-sub").textContent = names.length === 1 ? names[0] : `${names.length} repos selected`;
  const def = viewDef(view);
  if (def.tag && !$("#s-proj").value) $("#s-proj").value = def.tag;
  else if (names.length === 1 && !$("#s-proj").value && tagsOf(names[0])[0]) $("#s-proj").value = tagsOf(names[0])[0];
  refreshPrompt(); sendDlg.showModal();
}

/* ---------- Misc UI ---------- */
let toastT;
function toast(t) { $("#toast-t").textContent = t; $("#toast").classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => $("#toast").classList.remove("is-on"), 2000); }
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { const a = document.createElement("textarea"); a.value = text; document.body.append(a); a.select(); try { document.execCommand("copy"); toast(msg); } catch { toast("Copy failed"); } a.remove(); }
}
function segState(sel, val, key) {
  const seg = $(sel); $$(".seg__item", seg).forEach(b => b.setAttribute("aria-checked", String(b.dataset[key] === val)));
  const on = $('.seg__item[aria-checked="true"]', seg), th = $(".seg__thumb", seg);
  if (on && th && on.offsetWidth) { th.style.width = on.offsetWidth + "px"; th.style.transform = `translateX(${on.offsetLeft}px)`; }
}
let theme = load("ss-theme-choice", null) || (() => { try { return localStorage.getItem("ss-theme"); } catch { return null; } })() || "system";
const media = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const dark = theme === "dark" || (theme === "system" && media.matches);
  document.documentElement.classList.toggle("dark", dark); document.documentElement.classList.toggle("light", !dark);
  try { localStorage.setItem("ss-theme", theme); } catch {}
  segState("#theme", theme, "theme");
}
media.addEventListener("change", () => theme === "system" && applyTheme());
const setNav = open => { document.body.classList.toggle("nav-open", open); $("#menu").setAttribute("aria-expanded", String(open)); };

/* ---------- Events ---------- */
window.addEventListener("hashchange", () => { view = decodeURIComponent(location.hash.slice(1)) ? location.hash.slice(1) : "all"; selected.clear(); setNav(false); render(); $("#main").scrollIntoView({ block: "start" }); });
$("#q").addEventListener("input", render);
$("#clear-q").addEventListener("click", () => { $("#q").value = ""; render(); $("#q").focus(); });
$("#sort").addEventListener("change", e => { st.sort = e.target.value; persist(); render(); });
$("#shuffle").addEventListener("click", () => { gemSeed = Math.random(); gems(); });
$("#resync").addEventListener("click", sync);
$("#menu").addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
$("#scrim").addEventListener("click", () => setNav(false));
$$("#layout .seg__item").forEach(b => b.addEventListener("click", () => { st.layout = b.dataset.layout; persist(); render(); }));
$$("#theme .seg__item").forEach(b => b.addEventListener("click", () => { theme = b.dataset.theme; applyTheme(); }));

document.addEventListener("click", e => {
  const pick = e.target.closest("[data-pick]");
  if (pick) { const n = pick.closest("[data-n]").dataset.n; toggle(n, pick.checked); render(); return; }
  if (e.target.id === "all-check") { const rows = list(); rows.forEach(r => e.target.checked ? selected.add(r.name) : selected.delete(r.name)); render(); return; }
  if (e.target.closest(".hit")) return;
  const row = e.target.closest("[data-n]");
  if (row && !e.target.closest("#sheet")) { e.preventDefault(); openSheet(row.dataset.n); return; }
  const add = e.target.closest("[data-addtag]"); if (add && openName) { addTag(openName, add.dataset.addtag); openSheet(openName); toast("Tagged " + add.dataset.addtag); return; }
  const un = e.target.closest("[data-untag]"); if (un && openName) { removeTag(openName, un.dataset.untag); openSheet(openName); return; }
  if (e.target.closest("[data-close]")) { closeSheet(); return; }
  if (e.target.closest("#d-copy") && openName) { copy(repos.find(r => r.name === openName).url, "Link copied"); }
});
document.addEventListener("keydown", e => {
  if (e.target.id === "d-tag" && e.key === "Enter") { e.preventDefault(); addTag(openName, e.target.value); openSheet(openName); setTimeout(() => $("#d-tag")?.focus(), 70); return; }
  if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $("#q").focus(); return; }
  if (e.key === "Escape") { if (sheet.classList.contains("is-open")) closeSheet(); else if (document.activeElement === $("#q") && $("#q").value) { $("#q").value = ""; render(); } else setNav(false); }
  if (e.key === "Enter" && e.target.closest?.("tr[data-n], .rcard") && !e.target.matches("input,a")) openSheet(e.target.closest("[data-n]").dataset.n);
});
document.addEventListener("input", e => {
  if (e.target.id === "d-note" && openName) { const v = e.target.value.trim(); v ? st.notes[openName] = v : delete st.notes[openName]; persist(); }
});
document.addEventListener("change", e => {
  if (e.target.id === "d-cat" && openName) { const v = e.target.value; v === (fixed[openName.toLowerCase()] || guess(repos.find(r => r.name === openName))) ? delete st.cat[openName] : st.cat[openName] = v; persist(); $("#d-shelf").textContent = shelfName[v]; toast("Moved to " + shelfName[v]); }
});
$("#d-claude").addEventListener("click", () => { const n = openName; closeSheet(); openSend([n]); });
$("#sel-claude").addEventListener("click", () => openSend([...selected]));
$("#sel-clear").addEventListener("click", () => { selected.clear(); render(); });
$("#sel-share").addEventListener("click", () => copy([...selected].map(n => `${n}: https://github.com/${n}`).join("\n"), `${selected.size} links copied`));
$("#s-proj").addEventListener("input", refreshPrompt);
$("#s-mode").addEventListener("change", refreshPrompt);
$("#s-prompt").addEventListener("input", syncOpen);
$("#s-copy").addEventListener("click", () => copy($("#s-prompt").value, "Prompt copied"));
$("#s-open").addEventListener("click", () => setTimeout(() => sendDlg.close(), 100));
sendDlg.addEventListener("click", e => { if (e.target === sendDlg) sendDlg.close(); });

const tagDlg = $("#tagdlg");
$("#sel-tag").addEventListener("click", () => {
  const used = [...new Set([...PROJECTS, ...Object.values(st.tags).flat()])];
  $("#tag-quick").innerHTML = used.slice(0, 12).map(t => `<button type="button" class="chip chip--outline" data-quick="${esc(t)}" style="cursor:pointer">${esc(t)}</button>`).join("");
  $("#tag-in").value = ""; tagDlg.showModal();
});
$("#tag-quick").addEventListener("click", e => { const b = e.target.closest("[data-quick]"); if (b) $("#tag-in").value = b.dataset.quick; });
$("#tag-cancel").addEventListener("click", () => tagDlg.close());
$("#tag-ok").addEventListener("click", () => { const t = $("#tag-in").value.trim(); if (!t) return $("#tag-in").focus(); selected.forEach(n => addTag(n, t)); toast(`Tagged ${selected.size} with ${t}`); tagDlg.close(); render(); });
tagDlg.addEventListener("click", e => { if (e.target === tagDlg) tagDlg.close(); });

$("#projects").innerHTML = PROJECTS.map(p => `<option value="${esc(p)}">`).join("");
window.addEventListener("resize", () => { segState("#layout", st.layout, "layout"); segState("#theme", theme, "theme"); });
applyTheme();
boot();
})();
