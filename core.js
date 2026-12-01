// Star Shelf core: user, saved state, data loading, shelf logic. Shared via window.SS.
(() => {
"use strict";
const OWNER = "Meykiio";
const SS = window.SS = {};
const $ = SS.$ = (s, r = document) => r.querySelector(s);
SS.$$ = (s, r = document) => [...r.querySelectorAll(s)];
SS.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
SS.ic = (n, c = "") => `<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
const load = SS.load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = SS.save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
SS.days = iso => (Date.now() - new Date(iso)) / 864e5;
SS.ago = iso => { const d = SS.days(iso); return d < 1 ? "today" : d < 2 ? "yesterday" : d < 45 ? Math.round(d) + "d ago" : d < 600 ? Math.round(d / 30) + "mo ago" : (d / 365).toFixed(1) + "y ago"; };
SS.kfmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 1e4 ? 0 : 1) + "k" : String(n);

/* ---------- Whose stars ---------- */
const VALID = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const fromUrl = new URLSearchParams(location.search).get("user");
const USER = SS.USER = VALID.test(fromUrl || "") ? fromUrl : (VALID.test(load("ss-user", "")) ? load("ss-user") : OWNER);
SS.isOwner = USER.toLowerCase() === OWNER.toLowerCase();
SS.OWNER = OWNER;
SS.VALID = VALID;
SS.switchUser = name => {
  name = name.trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//i, "").split("/")[0];
  if (!VALID.test(name)) return false;
  save("ss-user", name);
  location.href = location.pathname + (name.toLowerCase() === OWNER.toLowerCase() ? "" : "?user=" + encodeURIComponent(name)) + "#all";
  return true;
};

/* ---------- Saved state, one per GitHub user, kept in this browser ---------- */
const KEY = "starshelf:v3:" + USER.toLowerCase(), CACHE = "starshelf:cache3:" + USER.toLowerCase();
const DEFAULTS = { tags: {}, notes: {}, cat: {}, layout: matchMedia("(max-width: 899px)").matches ? "cards" : "table", sort: "starred", lang: "", fresh: false };
let saved = load(KEY, null);
if (!saved && SS.isOwner) { const v2 = load("starshelf:v2", null); if (v2) saved = { tags: v2.tags || {}, notes: v2.notes || {}, layout: v2.layout, sort: v2.sort }; }
const st = SS.st = Object.assign({}, DEFAULTS, saved || {});
const shelfIds = new Set(CATS.map(c => c[0]));
for (const n in st.cat) if (!shelfIds.has(st.cat[n])) delete st.cat[n];
if (SS.isOwner && !st.seeded) {
  for (const [tag, list] of Object.entries(OWNER_TAGS)) for (const n of list.split(/\s+/).filter(Boolean)) st.tags[n] = [...new Set([...(st.tags[n] || []), tag])];
  st.seeded = 1;
}
SS.persist = () => save(KEY, st);
SS.persist();
SS.exportData = () => ({ app: "star-shelf", version: 3, user: USER, exported_at: new Date().toISOString(), tags: st.tags, notes: st.notes, cat: st.cat });
SS.importData = j => {
  if (!j || typeof j !== "object" || !j.tags) throw new Error("This file is not a Star Shelf backup");
  for (const [n, t] of Object.entries(j.tags || {})) if (Array.isArray(t)) st.tags[n] = [...new Set([...(st.tags[n] || []), ...t.map(String)])];
  for (const [n, v] of Object.entries(j.notes || {})) if (v && !st.notes[n]) st.notes[n] = String(v);
  for (const [n, v] of Object.entries(j.cat || {})) if (shelfIds.has(v)) st.cat[n] = v;
  SS.persist();
};

/* ---------- Shelves ---------- */
SS.shelfName = Object.fromEntries(CATS.map(c => [c[0], c[1]]));
SS.shelfUse = Object.fromEntries(CATS.map(c => [c[0], c[2]]));
const fixed = {};
if (SS.isOwner) for (const [k, list] of Object.entries(MAP)) for (const n of list.split(/\s+/).filter(Boolean)) fixed[n.toLowerCase()] = k;
SS.autoShelf = r => r._auto || (r._auto = fixed[r.name.toLowerCase()] || classify(r));
SS.shelfOf = r => st.cat[r.name] || SS.autoShelf(r);
SS.tagsOf = n => st.tags[n] || [];
SS.touched = n => SS.tagsOf(n).length > 0 || !!st.notes[n];
SS.allTags = () => [...new Set(Object.values(st.tags).flat())].sort((a, b) => a.localeCompare(b));

/* ---------- Data: cached copy first (instant), then GitHub live ---------- */
SS.repos = [];
SS.status = { state: "loading", text: "Loading stars…" };
const fromApi = s => ({ name: s.repo.full_name, url: s.repo.html_url, description: s.repo.description || "", language: s.repo.language, stars: s.repo.stargazers_count,
  pushed_at: s.repo.pushed_at, starred_at: s.starred_at, archived: s.repo.archived, topics: s.repo.topics || [], license: s.repo.license?.spdx_id || null, homepage: s.repo.homepage || "" });
const strip = r => { const { _auto, ...rest } = r; return rest; };
/* ---------- GitHub access: 60 requests/hour free, 5,000 with the visitor's own token ---------- */
SS.token = () => load("ss-token", "");
SS.setToken = t => { t = (t || "").trim(); if (t && !/^(gh[pousr]_|github_pat_)[A-Za-z0-9_]{20,}$/.test(t)) return false; t ? save("ss-token", t) : localStorage.removeItem("ss-token"); return true; };
SS.gh = (url, accept = "application/vnd.github+json", extra = {}) => {
  const headers = { Accept: accept, ...extra }; if (SS.token()) headers.Authorization = "Bearer " + SS.token();
  return fetch(url, { headers });
};
const limitError = r => {
  const reset = +r.headers.get("x-ratelimit-reset"), at = reset ? new Date(reset * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
  return Object.assign(new Error(SS.token() ? `GitHub limit reached${at ? ", resets at " + at : ""}` : `GitHub's free limit (60 requests an hour) is used up${at ? ", it resets at " + at : ""}. Add a free token to get 5,000`), { code: "limit" });
};
SS.limitError = limitError;

const FRESH_MIN = 30, PAGES = () => SS.token() ? 40 : 10;
SS.boot = async () => {
  const cached = load(CACHE, null);
  if (cached?.repos?.length) { SS.repos = cached.repos.map(strip); SS.status = { state: "ok", text: `${cached.repos.length} stars`, at: cached.at, capped: cached.capped }; SS.render(); }
  else if (SS.isOwner) {
    try { const r = await fetch("stars.json", { cache: "no-store" }); if (r.ok) { const j = await r.json(); SS.repos = j.repos.map(strip); SS.render(); } } catch {}
  }
  if (!cached?.at || Date.now() - cached.at > FRESH_MIN * 6e4) SS.sync(); else SS.renderSync?.();
};
SS.sync = async () => {
  SS.status = { ...SS.status, state: "syncing", text: "Syncing with GitHub…" }; SS.renderSync?.();
  const cached = load(CACHE, null), url = p => `https://api.github.com/users/${encodeURIComponent(USER)}/starred?per_page=100&page=${p}`;
  try {
    let all = [], etag = null, capped = false;
    for (let p = 1; p <= PAGES(); p++) {
      // Page 1 is asked "only if changed": an unchanged answer (304) costs nothing against the limit.
      const r = await SS.gh(url(p), "application/vnd.github.star+json", p === 1 && cached?.etag && cached.repos?.length ? { "If-None-Match": cached.etag } : {});
      if (p === 1 && r.status === 304) { all = null; break; }
      if (r.status === 404) throw Object.assign(new Error(`No GitHub user called ${USER}`), { code: 404 });
      if (r.status === 401) { SS.setToken(""); throw new Error("Your GitHub token was refused and has been removed"); }
      if (r.status === 403 || r.status === 429) throw limitError(r);
      if (!r.ok) throw new Error("GitHub error " + r.status);
      if (p === 1) etag = r.headers.get("etag");
      const j = await r.json(); all = all.concat(j);
      if (!cached?.repos?.length && !SS.isOwner) { SS.repos = all.map(fromApi); SS.render(); }
      if (j.length < 100) break;
      if (p === PAGES()) capped = true;
    }
    if (all) { SS.repos = all.map(fromApi); save(CACHE, { at: Date.now(), etag, capped, repos: SS.repos.map(strip) }); }
    else save(CACHE, { ...cached, at: Date.now() });
    SS.status = { state: "ok", text: `${SS.repos.length} stars`, at: Date.now(), capped: all ? capped : cached.capped };
  } catch (e) {
    SS.status = { state: e.code === 404 ? "missing" : "error", limit: e.code === "limit", text: e.message, at: SS.status.at, capped: SS.status.capped };
  }
  SS.render();
};
})();
