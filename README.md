# Star Shelf

See anyone's GitHub stars sorted onto 10 shelves, tag them by project, and send them to Claude.

- **Dashboard:** https://meykiio.github.io/star-shelf/ shows my stars. Add `?user=<github-username>` (or use the switcher) to see anyone's.
- **For AI agents:** [`STARS.md`](STARS.md) (readable) and [`stars.json`](stars.json) (structured). Rebuilt daily by a GitHub Action, so new stars appear automatically.

## What the dashboard does

- 10 shelves: Agent Skills & Prompts, AI Agents & Automation, AI Models & Infra, AI Media, UI & Design, Coding Tools & Starters, Dev Tools & Security, Data, Scraping & Research, Open-Source Apps, Learning & Inspiration.
- Search, language filter, "maintained only", sort. Read a repo's README without leaving the page.
- Tag repos by project, write notes, move a repo to another shelf. Saved in your browser; download a backup to move devices.
- Pick several repos and send them to Claude (research, build, compare, video idea) or copy them as Markdown for any agent.
- No account, no server: it reads public stars from the GitHub API.

## GitHub limits and the optional token

Without a token GitHub allows 60 requests an hour per visitor, and each shelf loads its newest 1,000 stars. Shelves are cached for 30 minutes, and "Sync now" first asks GitHub if anything changed (a free check).

For 5,000 requests an hour and all stars, add a token in **Settings**:

1. [Create a fine-grained token](https://github.com/settings/personal-access-tokens/new).
2. Repository access: **Public repositories**. Permissions: none. Expiration: 90 days.
3. Paste it into Settings and save. It stays in your browser and is only sent to GitHub.

## Add this to any CLAUDE.md / AGENTS.md

```
Before choosing a library, tool or template, check my starred-repos catalog first:
https://raw.githubusercontent.com/Meykiio/star-shelf/main/STARS.md
Pick the shelf that matches the task, prefer actively maintained repos, and read the README before recommending one.
```

## How it's sorted

`categories.js` holds the shelves and their "use when" rules. My stars are hand-sorted there (`MAP`). Everyone else's, and my new stars, are auto-sorted by weighted keyword rules (`W`, about 75% agreement with the hand sort) and marked _(auto-sorted)_ in the catalog.
