// Star Shelf panels: repo detail (with README), send to Claude, tagging, user switch, backup.
(() => {
"use strict";
const SS = window.SS, { $, esc, ic, st, ago, kfmt, days } = SS;
SS.PROJECTS = SS.isOwner ? ["Dirbrk", "JOAT store", "Motif Studio", "MOTION.md", "Video skill", "Digitized", "Yuno", "Portfolio", "Try", "Content idea", "Share"]
  : ["Next project", "Try this week", "Content idea", "Share"];
const suggestions = exclude => [...new Set([...SS.allTags(), ...SS.PROJECTS])].filter(t => !exclude.includes(t));
const find = n => SS.repos.find(r => r.name === n);

/* ---------- Toast and copy ---------- */
let toastT;
SS.toast = t => { $("#toast-t").textContent = t; $("#toast").classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => $("#toast").classList.remove("is-on"), 2200); };
SS.copy = async (text, msg) => {
  try { await navigator.clipboard.writeText(text); SS.toast(msg); }
  catch { const a = document.createElement("textarea"); a.value = text; document.body.append(a); a.select(); try { document.execCommand("copy"); SS.toast(msg); } catch { SS.toast("Copy failed"); } a.remove(); }
};
SS.markdown = (rows, title) => `## ${title} (${rows.length} repos, from @${SS.USER}'s GitHub stars)\n\n` + rows.map(r =>
  `- [${r.name}](${r.url}): ${r.description || "no description"} (${[r.language, "★" + kfmt(r.stars), r.archived ? "archived" : "updated " + ago(r.pushed_at)].filter(Boolean).join(", ")})${st.notes[r.name] ? ` Note: ${st.notes[r.name]}` : ""}`).join("\n");

/* ---------- Repo detail ---------- */
const sheet = $("#sheet");
let opener = null;
SS.openName = null;
SS.openSheet = n => {
  const r = find(n); if (!r) return;
  if (!SS.openName) opener = document.activeElement;
  SS.openName = n;
  const s = SS.shelfOf(r), mine = SS.tagsOf(n);
  $("#d-shelf").textContent = SS.shelfName[s]; $("#d-name").textContent = r.name; $("#d-desc").textContent = r.description || "No description";
  $("#d-open").href = r.url;
  $("#d-body").innerHTML = `
    <dl class="facts">
      <div class="fact"><dt>Stars</dt><dd>${kfmt(r.stars)}</dd></div>
      <div class="fact"><dt>Last update</dt><dd class="${days(r.pushed_at) > 730 || r.archived ? "stale" : ""}">${r.archived ? "Archived" : esc(ago(r.pushed_at))}</dd></div>
      <div class="fact"><dt>Starred</dt><dd>${esc(ago(r.starred_at))}</dd></div>
      <div class="fact"><dt>Language · licence</dt><dd class="fact__text">${esc(r.language || "None")} · ${esc(r.license || "None")}</dd></div>
    </dl>
    ${r.homepage ? `<a class="t-sm link" href="${esc(r.homepage)}" target="_blank" rel="noopener">${ic("external")}${esc(r.homepage.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a>` : ""}
    ${r.topics?.length ? `<div class="row">${r.topics.slice(0, 12).map(t => `<span class="chip chip--sm">${esc(t)}</span>`).join("")}</div>` : ""}
    <details class="readme" id="d-readme"><summary>${ic("book")}Read the README here</summary><div class="readme__body" id="d-readme-body"><div class="skeleton"></div></div></details>
    <div class="field"><label class="label" for="d-tag">Projects and tags</label>
      <div class="taginput">${mine.map(t => `<span class="chip chip--outline">${esc(t)}<button class="chip__x" type="button" data-untag="${esc(t)}" aria-label="Remove ${esc(t)}">${ic("x")}</button></span>`).join("")}
      <input id="d-tag" placeholder="${mine.length ? "Add another" : "Type a project, press Enter"}" list="projects" autocomplete="off"></div>
      <div class="suggest">${suggestions(mine).slice(0, 8).map(t => `<button type="button" class="chip chip--sm chip--outline" data-addtag="${esc(t)}">${ic("plus")}${esc(t)}</button>`).join("")}</div>
    </div>
    <div class="field"><label class="label" for="d-note">Note to self</label><textarea class="input" id="d-note" rows="3" placeholder="Why you starred it, where it fits">${esc(st.notes[n] || "")}</textarea><p class="t-xs muted">Saved in this browser as you type.</p></div>
    <div class="field"><label class="label" for="d-cat">Shelf</label><select class="select" id="d-cat">${CATS.map(([id, nm]) => `<option value="${id}"${id === s ? " selected" : ""}>${esc(nm)}${id === SS.autoShelf(r) ? " (auto)" : ""}</option>`).join("")}</select></div>
    <div class="row"><button class="btn btn--ghost btn--sm" type="button" id="d-copy">${ic("copy")}Copy link</button><a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(r.name + ": " + r.url)}">${ic("message")}WhatsApp</a></div>`;
  sheet.classList.add("is-open"); sheet.setAttribute("aria-hidden", "false");
  setTimeout(() => $(".dialog__close", sheet).focus(), 60);
};
SS.closeSheet = () => { sheet.classList.remove("is-open"); sheet.setAttribute("aria-hidden", "true"); SS.openName = null; opener?.focus?.(); SS.render(); };
SS.addTag = (n, t) => { t = t.trim(); if (!t) return; st.tags[n] = [...new Set([...SS.tagsOf(n), t])]; SS.persist(); };
SS.removeTag = (n, t) => { st.tags[n] = SS.tagsOf(n).filter(x => x !== t); if (!st.tags[n].length) delete st.tags[n]; SS.persist(); };

/* ---------- README, rendered by GitHub, cleaned before display ---------- */
const readmes = {};
SS.loadReadme = async n => {
  const box = $("#d-readme-body");
  try {
    if (!readmes[n]) {
      const r = await SS.gh(`https://api.github.com/repos/${n}/readme`, "application/vnd.github.html+json");
      if (r.status === 403 || r.status === 429) throw SS.limitError(r);
      if (!r.ok) throw new Error(r.status === 404 ? "This repo has no README." : "Could not load the README.");
      readmes[n] = clean(await r.text(), n);
    }
    if (SS.openName === n) box.innerHTML = readmes[n];
  } catch (e) { if (SS.openName === n) box.innerHTML = `<p class="t-sm muted">${esc(e.message)}</p>`; }
};
function clean(html, n) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,iframe,object,embed,form,input,button,link,meta").forEach(e => e.remove());
  doc.querySelectorAll("*").forEach(el => {
    for (const a of [...el.attributes]) if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value) || a.name === "style") el.removeAttribute(a.name);
  });
  const abs = (u, raw) => /^(https?:|mailto:|#|data:image\/)/i.test(u) ? u : `https://${raw ? "raw.githubusercontent.com" : "github.com"}/${n}/${raw ? "" : "blob/"}HEAD/${u.replace(/^\.?\//, "")}`;
  doc.querySelectorAll("img[src]").forEach(i => { i.src = abs(i.getAttribute("src"), true); i.loading = "lazy"; i.removeAttribute("srcset"); });
  doc.querySelectorAll("a[href]").forEach(a => { const h = a.getAttribute("href"); if (h.startsWith("#")) { a.removeAttribute("href"); return; } a.href = abs(h, false); a.target = "_blank"; a.rel = "noopener"; });
  return doc.body.innerHTML;
}

/* ---------- Send to Claude ---------- */
const sendDlg = $("#send");
let sendNames = [];
const ASK = {
  research: "Research each repo using current sources: what it does, how mature and maintained it is, its licence, and whether it fits my project. Give a verdict per repo (use it, maybe, skip) and how I would plug it in.",
  build: "Use these repos as references or dependencies in my next build. Read their current README and docs first, then tell me exactly how to integrate them and write the prompt I should give my coding agent.",
  compare: "Compare these repos for my use case and pick one. Show only the trade-offs that matter, then give me your pick and the first step.",
  content: SS.isOwner ? "Turn these into a short-form video idea for my mostly Algerian audience: a hook in Darija, what to show on screen as proof, and why it saves or makes them money."
    : "Turn these into a short-form video idea: a strong hook, what to show on screen as proof, and why it saves or makes the viewer money."
};
const buildPrompt = () => {
  const proj = $("#s-proj").value.trim(), mode = $('input[name="mode"]:checked').value;
  const items = sendNames.map(find).filter(Boolean).map(r => `- ${r.name} (${r.url}): ${r.description || "no description"}${st.notes[r.name] ? ` | My note: ${st.notes[r.name]}` : ""}`).join("\n");
  return `${proj ? `I'm working on my project "${proj}".` : "I'm working on one of my projects."} These are GitHub repos I starred:\n${items}\n\n${ASK[mode]}`;
};
SS.refreshPrompt = () => { $("#s-prompt").value = buildPrompt(); SS.syncOpen(); };
SS.syncOpen = () => { $("#s-open").href = "https://claude.ai/new?q=" + encodeURIComponent($("#s-prompt").value); };
SS.openSend = names => {
  sendNames = names;
  $("#send-sub").textContent = names.length === 1 ? names[0] : `${names.length} repos selected`;
  const def = SS.viewDef(SS.view);
  if (def.tag) $("#s-proj").value = def.tag;
  else if (names.length === 1 && !$("#s-proj").value && SS.tagsOf(names[0])[0]) $("#s-proj").value = SS.tagsOf(names[0])[0];
  SS.refreshPrompt(); sendDlg.showModal();
};

/* ---------- Tag many, switch user, backup ---------- */
SS.openTagMany = () => {
  $("#tag-quick").innerHTML = suggestions([]).slice(0, 12).map(t => `<button type="button" class="chip chip--outline chip--btn" data-quick="${esc(t)}">${esc(t)}</button>`).join("");
  $("#tag-in").value = ""; $("#tagdlg").showModal(); setTimeout(() => $("#tag-in").focus(), 50);
};
SS.openUser = () => {
  $("#u-in").value = ""; $("#u-err").hidden = true;
  const recent = SS.load("ss-recent", []).filter(u => u.toLowerCase() !== SS.USER.toLowerCase());
  $("#u-recent").innerHTML = [SS.isOwner ? "" : SS.OWNER, ...recent].filter(Boolean).slice(0, 6).map(u => `<button type="button" class="chip chip--outline chip--btn" data-user="${esc(u)}">@${esc(u)}</button>`).join("");
  $("#userdlg").showModal(); setTimeout(() => $("#u-in").focus(), 50);
};
SS.goUser = name => {
  const clean = name.trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//i, "").split("/")[0];
  if (!SS.VALID.test(clean)) { $("#u-err").hidden = false; return; }
  SS.save("ss-recent", [clean, ...SS.load("ss-recent", []).filter(u => u.toLowerCase() !== clean.toLowerCase())].slice(0, 8));
  SS.switchUser(clean);
};
SS.openMore = (focusToken = false) => {
  const n = Object.keys(st.tags).length, m = Object.keys(st.notes).length;
  $("#m-sum").textContent = `${n} tagged repo${n === 1 ? "" : "s"} and ${m} note${m === 1 ? "" : "s"} saved in this browser for @${SS.USER}.`;
  $("#m-share").value = location.origin + location.pathname + "?user=" + encodeURIComponent(SS.USER);
  SS.tokenUi();
  $("#moredlg").showModal();
  if (focusToken) setTimeout(() => $("#m-token").focus(), 60);
};
SS.tokenUi = () => {
  const on = !!SS.token();
  $("#m-token-state").textContent = on ? "Connected: 5,000 requests an hour, all stars load." : "Not connected: 60 requests an hour and the newest 1,000 stars per person.";
  $("#m-token").value = ""; $("#m-token").placeholder = on ? "Token saved. Paste a new one to replace it" : "github_pat_…";
  $("#m-token-off").hidden = !on; $("#m-token-err").hidden = true;
};
SS.saveToken = () => {
  if (!SS.setToken($("#m-token").value)) { $("#m-token-err").hidden = false; return; }
  SS.tokenUi(); $("#moredlg").close(); SS.toast("GitHub connected"); SS.sync();
};
SS.download = () => {
  const blob = new Blob([JSON.stringify(SS.exportData(), null, 2)], { type: "application/json" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `star-shelf-${SS.USER}.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  SS.toast("Backup downloaded");
};
SS.upload = async file => {
  try { SS.importData(JSON.parse(await file.text())); SS.toast("Backup restored"); $("#moredlg").close(); SS.render(); }
  catch (e) { SS.toast(e.message.includes("Star Shelf") ? e.message : "This file could not be read"); }
};
$("#projects").innerHTML = SS.PROJECTS.map(p => `<option value="${esc(p)}">`).join("");
})();
