{
const USER = "Meykiio";
const KEY = "starshelf:v1", CACHE = "starshelf:cache";
const LANES = ["Dirbrk", "JOAT store", "Motif Studio", "MOTION.md", "Video skill", "Digitized", "Yuno", "Portfolio", "Try", "Content idea", "Share"];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const st = Object.assign({ tags: {}, notes: {}, cat: {}, seen: null }, load(KEY, {}));
let repos = [], picked = new Set(), view = "all", cat = "all", tagF = null;
const catName = Object.fromEntries(CATS.map(c => [c[0], c[1]])), catUse = Object.fromEntries(CATS.map(c => [c[0], c[2]]));
const fixed = {};
for (const [k, list] of Object.entries(MAP)) { const c = k; for (const n of list.split(/\s+/).filter(Boolean)) fixed[n.toLowerCase()] = c; }

function guessCat(r) {
  const hay = [r.full_name, r.description, (r.topics || []).join(" ")].join(" ");
  return (RULES.find(([, re]) => re.test(hay)) || ["le"])[0];
}
const catOf = r => st.cat[r.full_name] || fixed[r.full_name.toLowerCase()] || guessCat(r);
const tagsOf = n => st.tags[n] || [];
const persist = () => save(KEY, st);

function ago(iso) {
  const d = (Date.now() - new Date(iso)) / 864e5;
  if (d < 1) return "today"; if (d < 2) return "yesterday";
  if (d < 45) return Math.round(d) + "d ago"; if (d < 600) return Math.round(d / 30) + "mo ago";
  return (d / 365).toFixed(1) + "y ago";
}
const kfmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 1e4 ? 0 : 1) + "k" : n;
function toast(t) { $("#toast").textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => $("#toast").textContent = "", 2500); }

async function sync() {
  $("#sync").textContent = "Syncing with GitHub…";
  const cached = load(CACHE, null);
  try {
    let all = [];
    for (let p = 1; p < 30; p++) {
      const r = await fetch(`https://api.github.com/users/${USER}/starred?per_page=100&page=${p}`, { headers: { Accept: "application/vnd.github.star+json" } });
      if (!r.ok) throw new Error(r.status === 403 ? "GitHub rate limit hit, showing last sync" : "GitHub said " + r.status);
      const j = await r.json(); all = all.concat(j); if (j.length < 100) break;
    }
    repos = all.map(s => ({ ...s.repo, starred_at: s.starred_at }));
    save(CACHE, { at: Date.now(), repos: repos.map(slim) });
    report(Date.now());
  } catch (e) {
    if (cached) { repos = cached.repos; report(cached.at, e.message); }
    else $("#sync").textContent = e.message + ". Try again in a few minutes.";
  }
  if (!st.seen) st.seen = repos.map(r => r.full_name);
  render();
}
function slim(r) {
  return { full_name: r.full_name, html_url: r.html_url, description: r.description, language: r.language, topics: r.topics,
    stargazers_count: r.stargazers_count, pushed_at: r.pushed_at, starred_at: r.starred_at, archived: r.archived };
}
function report(at, warn) {
  const fresh = newOnes().length;
  const d = new Date(at), when = Date.now() - at < 864e5 ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ago(d.toISOString());
  $("#sync").innerHTML = `${repos.length} stars · synced ${esc(when)}` +
    (fresh ? ` · <b>${fresh} new</b>` : "") + (warn ? ` · ${esc(warn)}` : "");
}
const newOnes = () => st.seen ? repos.filter(r => !st.seen.includes(r.full_name)) : [];

function filtered() {
  const q = $("#q").value.trim().toLowerCase();
  const fresh = new Set(newOnes().map(r => r.full_name));
  return repos.filter(r => {
    if (cat !== "all" && catOf(r) !== cat) return false;
    if (tagF && !tagsOf(r.full_name).includes(tagF)) return false;
    if (view === "new" && !fresh.has(r.full_name)) return false;
    if (view === "tagged" && !tagsOf(r.full_name).length && !st.notes[r.full_name]) return false;
    if (view === "untouched" && (tagsOf(r.full_name).length || st.notes[r.full_name])) return false;
    if (!q) return true;
    return [r.full_name, r.description, (r.topics || []).join(" "), st.notes[r.full_name], tagsOf(r.full_name).join(" "), r.language]
      .join(" ").toLowerCase().includes(q);
  }).sort((a, b) => view === "popular" ? b.stargazers_count - a.stargazers_count
    : view === "active" ? new Date(b.pushed_at) - new Date(a.pushed_at)
    : new Date(b.starred_at) - new Date(a.starred_at));
}

function card(r) {
  const n = r.full_name, [o, name] = n.split("/"), t = tagsOf(n), note = st.notes[n];
  const isNew = st.seen && !st.seen.includes(n);
  return `<article class="card${picked.has(n) ? " on" : ""}" data-n="${esc(n)}">
    <div class="row"><a class="name" href="${esc(r.html_url)}" target="_blank" rel="noopener"><span>${esc(o)}/</span>${esc(name)}</a>
    <button class="pick" data-a="pick" aria-label="Pick ${esc(n)}"><i>${picked.has(n) ? "✓" : ""}</i></button></div>
    <p>${esc(r.description || "No description")}</p>
    <div class="meta"><span>★ ${kfmt(r.stargazers_count)}</span>${r.language ? `<span>${esc(r.language)}</span>` : ""}
      <span>updated ${esc(ago(r.pushed_at))}</span><span>starred ${esc(ago(r.starred_at))}</span>${isNew ? `<span class="new">new</span>` : ""}${r.archived ? "<span>archived</span>" : ""}</div>
    ${t.length ? `<div class="tags">${t.map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div>` : ""}
    ${note ? `<div class="note">${esc(note)}</div>` : ""}
    <div class="acts"><button data-a="edit">Tag / note</button><button data-a="ask">Ask Claude</button><span class="muted" style="margin-left:auto;align-self:center;font-size:12px">${esc(catName[catOf(r)])}</span></div>
  </article>`;
}

function chips() {
  const counts = {}; repos.forEach(r => { const c = catOf(r); counts[c] = (counts[c] || 0) + 1; });
  $("#cats").innerHTML = `<button class="chip" data-c="all" aria-pressed="${cat === "all"}">All shelves<small>${repos.length}</small></button>` +
    CATS.filter(([c]) => counts[c]).map(([c, l]) => `<button class="chip" data-c="${c}" aria-pressed="${cat === c}">${esc(l)}<small>${counts[c]}</small></button>`).join("");
  const v = [["all", "Recently starred"], ["new", `New since last visit (${newOnes().length})`], ["untouched", "Never used"], ["tagged", "Tagged"], ["active", "Most active"], ["popular", "Most popular"]];
  $("#views").innerHTML = v.map(([k, l]) => `<button class="chip" data-v="${k}" aria-pressed="${view === k}">${esc(l)}</button>`).join("");
  const used = [...new Set(Object.values(st.tags).flat())].sort();
  $("#tagbar").innerHTML = used.map(x => `<button class="chip" data-t="${esc(x)}" aria-pressed="${tagF === x}">#${esc(x)}</button>`).join("");
  const ll = $("#listlink"); ll.hidden = cat === "all" || !LIST_SLUG[cat];
  if (!ll.hidden) { ll.href = `https://github.com/stars/${USER}/lists/${LIST_SLUG[cat]}`; ll.textContent = `Use when: ${catUse[cat]} Open the GitHub list →`; }
  $("#projlist").innerHTML = [...new Set([...LANES, ...used])].map(x => `<option value="${esc(x)}">`).join("");
}

function rediscover() {
  const pool = repos.filter(r => !tagsOf(r.full_name).length && !st.notes[r.full_name] && Date.now() - new Date(r.starred_at) > 14 * 864e5);
  $("#rediscover").hidden = pool.length < 3;
  const pick = pool.sort(() => Math.random() - .5).slice(0, 3);
  $("#rdlist").innerHTML = pick.map(card).join("");
}

function render() {
  chips();
  const list = filtered();
  $("#grid").innerHTML = list.map(card).join("");
  $("#empty").hidden = list.length > 0 || !repos.length;
  if (!$("#rdlist").children.length) rediscover();
  if ($("#rdlist").children.length >= 3) $("#rediscover").hidden = view !== "all" || cat !== "all" || !!$("#q").value;
  tray();
}

function prompt(names) {
  const proj = $("#tproj").value.trim(), mode = $("#tmode").value;
  const items = names.map(n => repos.find(r => r.full_name === n)).filter(Boolean).map(r =>
    `- ${r.full_name} (${r.html_url}): ${r.description || "no description"}${st.notes[r.full_name] ? ` | My note: ${st.notes[r.full_name]}` : ""}`).join("\n");
  const ctx = proj ? `I'm working on my project "${proj}".` : "I'm working on one of my projects.";
  const ask = {
    research: "Research each repo using current sources: what it does, how mature and maintained it is, license, and whether it fits my project. Give a verdict per repo (use it, maybe, skip) and how I would plug it in.",
    build: "Use these repos as references or dependencies in my next build. Read their current README and docs first, then tell me exactly how to integrate them and write the prompt I should give my coding agent.",
    compare: "Compare these repos for my use case and pick one. Show the trade-offs that actually matter, then give me your pick and the first step.",
    content: "Turn these into a short-form video idea for my mostly Algerian audience: a hook in Darija, what to show on screen as proof, and why it saves or makes them money."
  }[mode];
  return `${ctx} These are GitHub repos I starred:\n${items}\n\n${ask}`;
}
const pickedList = () => [...picked];
function tray() {
  const n = picked.size; $("#tray").hidden = !n;
  if (!n) return;
  $("#tcount").textContent = `${n} picked`;
  $("#tclaude").href = "https://claude.ai/new?q=" + encodeURIComponent(prompt(pickedList()));
  const links = pickedList().map(x => `${x}: https://github.com/${x}`).join("\n");
  $("#twa").href = "https://wa.me/?text=" + encodeURIComponent("Check these out:\n" + links);
}
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { $("#bk").value = text; $("#bk").closest("details").open = true; toast("Copy blocked: text placed in the box below"); }
}

function openEdit(n) {
  const r = repos.find(x => x.full_name === n); if (!r) return;
  $("#dname").textContent = n; $("#ddesc").textContent = r.description || "";
  $("#dcat").innerHTML = CATS.map(([c, l]) => `<option value="${c}"${catOf(r) === c ? " selected" : ""}>${esc(l)}</option>`).join("");
  $("#dtags").value = tagsOf(n).join(", "); $("#dnote").value = st.notes[n] || "";
  $("#dlg").dataset.n = n; $("#dlg").showModal();
}
$("#dlg").addEventListener("close", () => {
  if ($("#dlg").returnValue !== "save") return;
  const n = $("#dlg").dataset.n;
  const t = [...new Set($("#dtags").value.split(",").map(s => s.trim()).filter(Boolean))];
  t.length ? st.tags[n] = t : delete st.tags[n];
  const note = $("#dnote").value.trim(); note ? st.notes[n] = note : delete st.notes[n];
  const c = $("#dcat").value; c !== (fixed[n.toLowerCase()] || guessCat(repos.find(x => x.full_name === n))) ? st.cat[n] = c : delete st.cat[n];
  persist(); render(); toast("Saved");
});

document.addEventListener("click", e => {
  const b = e.target.closest("button,a"); if (!b) return;
  const n = b.closest(".card")?.dataset.n;
  if (b.dataset.c) { cat = b.dataset.c; render(); }
  else if (b.dataset.v) { view = b.dataset.v; render(); }
  else if (b.dataset.t) { tagF = tagF === b.dataset.t ? null : b.dataset.t; render(); }
  else if (b.dataset.a === "pick") { picked.has(n) ? picked.delete(n) : picked.add(n); render(); }
  else if (b.dataset.a === "edit") openEdit(n);
  else if (b.dataset.a === "ask") window.open("https://claude.ai/new?q=" + encodeURIComponent(prompt([n])), "_blank", "noopener");
});
$("#q").addEventListener("input", render);
$("#shuffle").addEventListener("click", rediscover);
$("#resync").addEventListener("click", sync);
$("#tclear").addEventListener("click", () => { picked.clear(); render(); });
$("#tproj").addEventListener("input", tray);
$("#tmode").addEventListener("change", tray);
$("#tcopy").addEventListener("click", () => copy(prompt(pickedList()), "Prompt copied"));
$("#tlinks").addEventListener("click", () => copy(pickedList().map(x => "https://github.com/" + x).join("\n"), "Links copied"));
$("#ttag").addEventListener("click", () => {
  const p = $("#tproj").value.trim(); if (!p) { $("#tproj").focus(); return toast("Type a project name first"); }
  picked.forEach(n => st.tags[n] = [...new Set([...tagsOf(n), p])]); persist(); render(); toast(`Tagged ${picked.size} with ${p}`);
});
$("#bkcopy").addEventListener("click", () => copy(JSON.stringify({ tags: st.tags, notes: st.notes, cat: st.cat }), "Backup copied"));
$("#bkload").addEventListener("click", () => {
  try { const d = JSON.parse($("#bk").value); for (const k of ["tags", "notes", "cat"]) Object.assign(st[k], d[k] || {}); persist(); render(); toast("Imported"); }
  catch { toast("That backup text isn't valid"); }
});
window.addEventListener("pagehide", () => { if (repos.length) { st.seen = repos.map(r => r.full_name); persist(); } });

const c = load(CACHE, null);
if (c) { repos = c.repos; render(); }
sync();
}
