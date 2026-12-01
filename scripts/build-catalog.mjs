// Builds stars.json and STARS.md from Meykiio's GitHub stars.
// Runs daily in GitHub Actions (see .github/workflows/sync-stars.yml). Node 20+, no dependencies.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const USER = "Meykiio";
const ctx = {};
vm.runInNewContext(readFileSync(new URL("../categories.js", import.meta.url), "utf8"), ctx);
const { CATS, MAP, OWNER_TAGS, LIST_SLUG, classify } = ctx;

const fixed = {};
for (const [c, list] of Object.entries(MAP)) for (const n of list.split(/\s+/).filter(Boolean)) fixed[n.toLowerCase()] = c;
const tagsOf = {};
for (const [t, list] of Object.entries(OWNER_TAGS)) for (const n of list.split(/\s+/).filter(Boolean)) (tagsOf[n.toLowerCase()] ||= []).push(t);
const guess = r => classify({ name: r.full_name, description: r.description, topics: r.topics });

const headers = { Accept: "application/vnd.github.star+json", "User-Agent": "star-shelf" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

let all = [];
for (let p = 1; p < 50; p++) {
  const res = await fetch(`https://api.github.com/users/${USER}/starred?per_page=100&page=${p}`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const page = await res.json();
  all = all.concat(page);
  if (page.length < 100) break;
}

const repos = all.map(({ repo: r, starred_at }) => ({
  name: r.full_name,
  url: r.html_url,
  shelf: fixed[r.full_name.toLowerCase()] || guess(r),
  auto: !fixed[r.full_name.toLowerCase()],
  description: (r.description || "").trim(),
  topics: r.topics || [],
  language: r.language,
  stars: r.stargazers_count,
  pushed_at: r.pushed_at,
  starred_at,
  archived: r.archived,
  license: r.license?.spdx_id || null,
  tags: tagsOf[r.full_name.toLowerCase()] || [],
}));

const shelves = CATS.map(([id, name, use]) => ({
  id, name, use, list_url: LIST_SLUG[id] ? `https://github.com/stars/${USER}/lists/${LIST_SLUG[id]}` : null,
  count: repos.filter(r => r.shelf === id).length,
}));

writeFileSync("stars.json", JSON.stringify({ user: USER, updated_at: new Date().toISOString(), total: repos.length, shelves, repos }, null, 1));

const k = n => (n >= 1000 ? (n / 1000).toFixed(n >= 1e4 ? 0 : 1) + "k" : String(n));
const line = r => `- [${r.name}](${r.url}) (★${k(r.stars)}${r.language ? ", " + r.language : ""}${r.archived ? ", archived" : ""}): ${r.description.replace(/\s+/g, " ") || "no description"}${r.tags.length ? " `" + r.tags.join("` `") + "`" : ""}${r.auto ? " _(auto-sorted)_" : ""}`;

let md = `# Sifeddine's starred repos: catalog for AI agents

Updated ${new Date().toISOString().slice(0, 10)} · ${repos.length} repos · rebuilt daily from GitHub.

**How to use this (agents):** before choosing a library, tool, template or approach, find the shelf that matches the task below and check its repos first. Prefer repos with recent activity. Read the repo's README before recommending it. Repos tagged \`Digitized\` are built for Algeria (wilayas, couriers, local data). Machine-readable version: \`stars.json\` in this repo.

## Shelves

| Shelf | Use when | Repos |
|---|---|---|
${shelves.map(s => `| [${s.name}](#${s.id}) | ${s.use} | ${s.count} |`).join("\n")}
`;
for (const s of shelves) {
  const items = repos.filter(r => r.shelf === s.id).sort((a, b) => b.stars - a.stars);
  md += `\n<a id="${s.id}"></a>\n## ${s.name}\n\n_Use when: ${s.use}_\n\n${items.map(line).join("\n")}\n`;
}
writeFileSync("STARS.md", md);
console.log(`Catalog built: ${repos.length} repos, ${repos.filter(r => r.auto).length} auto-sorted.`);
