// Star Shelf events and startup. Loads after core.js, ui.js and panels.js.
(() => {
"use strict";
const SS = window.SS, { $, $$, st } = SS;

/* ---------- Theme ---------- */
let theme = (() => { try { return localStorage.getItem("ss-theme") || "system"; } catch { return "system"; } })();
const media = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const dark = theme === "dark" || (theme === "system" && media.matches);
  document.documentElement.classList.toggle("dark", dark); document.documentElement.classList.toggle("light", !dark);
  try { localStorage.setItem("ss-theme", theme); } catch {}
  SS.segState("#theme", theme, "theme");
}
media.addEventListener("change", () => theme === "system" && applyTheme());
const setNav = open => { document.body.classList.toggle("nav-open", open); $("#menu").setAttribute("aria-expanded", String(open)); };

/* ---------- Top bar and page head ---------- */
window.addEventListener("hashchange", () => {
  SS.view = decodeURIComponent(location.hash.slice(1)) || "all"; SS.selected.clear(); setNav(false); SS.render();
  $("#main").scrollIntoView({ block: "start" });
});
$("#q").addEventListener("input", SS.render);
$("#clear-q").addEventListener("click", () => { $("#q").value = ""; st.lang = ""; st.fresh = false; SS.persist(); SS.render(); $("#q").focus(); });
$("#sort").addEventListener("change", e => { st.sort = e.target.value; SS.persist(); SS.render(); });
$("#lang").addEventListener("change", e => { st.lang = e.target.value; SS.persist(); SS.render(); });
$("#fresh").addEventListener("click", () => { st.fresh = !st.fresh; SS.persist(); SS.render(); });
$("#copyview").addEventListener("click", () => { const rows = SS.list(); SS.copy(SS.markdown(rows, SS.viewDef(SS.view).title), `${rows.length} repos copied as Markdown`); });
$("#shuffle").addEventListener("click", SS.reshuffle);
$("#resync").addEventListener("click", SS.sync);
$("#menu").addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
$("#scrim").addEventListener("click", () => setNav(false));
$("#who").addEventListener("click", SS.openUser);
$("#more").addEventListener("click", () => SS.openMore());
$("#empty-token").addEventListener("click", () => SS.openMore(true));
$("#sync").addEventListener("click", e => { if (e.target.closest("[data-token]")) SS.openMore(true); });
$("#m-token-save").addEventListener("click", SS.saveToken);
$("#m-token").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); SS.saveToken(); } });
$("#m-token-off").addEventListener("click", () => { SS.setToken(""); SS.tokenUi(); SS.toast("Token removed from this browser"); });
$("#empty-switch").addEventListener("click", SS.openUser);
$$("#layout .seg__item").forEach(b => b.addEventListener("click", () => { st.layout = b.dataset.layout; SS.persist(); SS.render(); }));
$$("#theme .seg__item").forEach(b => b.addEventListener("click", () => { theme = b.dataset.theme; applyTheme(); }));

/* ---------- Welcome banner ---------- */
$("#hello-form").addEventListener("submit", e => { e.preventDefault(); SS.goUser($("#hello-in").value); });
$("#hello-x").addEventListener("click", () => { SS.save("ss-hello-off", true); $("#hello").hidden = true; });

/* ---------- Rows, chips, detail panel ---------- */
document.addEventListener("click", e => {
  const pick = e.target.closest("[data-pick]");
  if (pick) { const n = pick.closest("[data-n]").dataset.n; pick.checked ? SS.selected.add(n) : SS.selected.delete(n); SS.render(); return; }
  if (e.target.id === "all-check") { SS.list().forEach(r => e.target.checked ? SS.selected.add(r.name) : SS.selected.delete(r.name)); SS.render(); return; }
  if (e.target.closest(".hit")) return;
  const user = e.target.closest("[data-user]"); if (user) { SS.goUser(user.dataset.user); return; }
  const row = e.target.closest("[data-n]");
  if (row && !e.target.closest("#sheet")) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); SS.openSheet(row.dataset.n); return; }
  const n = SS.openName;
  const add = e.target.closest("[data-addtag]"); if (add && n) { SS.addTag(n, add.dataset.addtag); SS.openSheet(n); SS.toast("Tagged " + add.dataset.addtag); return; }
  const un = e.target.closest("[data-untag]"); if (un && n) { SS.removeTag(n, un.dataset.untag); SS.openSheet(n); return; }
  if (e.target.closest("[data-close]")) { SS.closeSheet(); return; }
  if (e.target.closest("#d-copy") && n) SS.copy(SS.repos.find(r => r.name === n).url, "Link copied");
});
document.addEventListener("toggle", e => { if (e.target.id === "d-readme" && e.target.open && SS.openName) SS.loadReadme(SS.openName); }, true);
document.addEventListener("keydown", e => {
  if (e.target.id === "d-tag" && e.key === "Enter") { e.preventDefault(); SS.addTag(SS.openName, e.target.value); SS.openSheet(SS.openName); setTimeout(() => $("#d-tag")?.focus(), 70); return; }
  if (e.target.id === "tag-in" && e.key === "Enter") { e.preventDefault(); $("#tag-ok").click(); return; }
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.querySelector("dialog[open]");
  if (e.key === "/" && !typing) { e.preventDefault(); $("#q").focus(); return; }
  if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
    if ($("#sheet").classList.contains("is-open")) SS.closeSheet();
    else if (document.activeElement === $("#q") && $("#q").value) { $("#q").value = ""; SS.render(); }
    else if (SS.selected.size) { SS.selected.clear(); SS.render(); }
    else setNav(false);
  }
  if (e.key === "Enter" && e.target.matches?.("tr[data-n], .rcard")) SS.openSheet(e.target.dataset.n);
});
document.addEventListener("input", e => {
  if (e.target.id === "d-note" && SS.openName) { const v = e.target.value.trim(); v ? st.notes[SS.openName] = v : delete st.notes[SS.openName]; SS.persist(); }
});
document.addEventListener("change", e => {
  if (e.target.id !== "d-cat" || !SS.openName) return;
  const r = SS.repos.find(x => x.name === SS.openName), v = e.target.value;
  v === SS.autoShelf(r) ? delete st.cat[r.name] : st.cat[r.name] = v; SS.persist();
  $("#d-shelf").textContent = SS.shelfName[v]; SS.toast("Moved to " + SS.shelfName[v]);
});
$("#d-claude").addEventListener("click", () => { const n = SS.openName; SS.closeSheet(); SS.openSend([n]); });

/* ---------- Selection bar and dialogs ---------- */
$("#sel-claude").addEventListener("click", () => SS.openSend([...SS.selected]));
$("#sel-clear").addEventListener("click", () => { SS.selected.clear(); SS.render(); });
$("#sel-tag").addEventListener("click", SS.openTagMany);
$("#sel-md").addEventListener("click", () => { const rows = SS.repos.filter(r => SS.selected.has(r.name)); SS.copy(SS.markdown(rows, "Picked repos"), `${rows.length} repos copied as Markdown`); });
$("#sel-share").addEventListener("click", () => SS.copy([...SS.selected].map(n => `${n}: https://github.com/${n}`).join("\n"), `${SS.selected.size} links copied`));
$("#s-proj").addEventListener("input", SS.refreshPrompt);
$("#s-mode").addEventListener("change", SS.refreshPrompt);
$("#s-prompt").addEventListener("input", SS.syncOpen);
$("#s-copy").addEventListener("click", () => SS.copy($("#s-prompt").value, "Prompt copied"));
$("#s-open").addEventListener("click", () => setTimeout(() => $("#send").close(), 100));
$("#tag-quick").addEventListener("click", e => { const b = e.target.closest("[data-quick]"); if (b) { $("#tag-in").value = b.dataset.quick; $("#tag-in").focus(); } });
$("#tag-cancel").addEventListener("click", () => $("#tagdlg").close());
$("#tag-ok").addEventListener("click", () => {
  const t = $("#tag-in").value.trim(); if (!t) return $("#tag-in").focus();
  SS.selected.forEach(n => SS.addTag(n, t)); SS.toast(`Tagged ${SS.selected.size} with ${t}`); $("#tagdlg").close(); SS.selected.clear(); SS.render();
});
$("#u-form").addEventListener("submit", e => { e.preventDefault(); SS.goUser($("#u-in").value); });
$("#m-export").addEventListener("click", SS.download);
$("#m-import").addEventListener("click", () => $("#m-file").click());
$("#m-file").addEventListener("change", e => { if (e.target.files[0]) SS.upload(e.target.files[0]); e.target.value = ""; });
$("#m-copy").addEventListener("click", () => SS.copy($("#m-share").value, "Share link copied"));
$$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

window.addEventListener("resize", () => { SS.segState("#layout", st.layout, "layout"); SS.segState("#theme", theme, "theme"); });
applyTheme();
SS.render();
SS.boot();
})();
