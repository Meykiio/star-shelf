# Star Shelf

My GitHub stars, sorted into 8 shelves by the kind of work they help with.

- **Dashboard:** https://meykiio.github.io/star-shelf/: browse, tag stars by project, pick a few and send them to Claude.
- **For AI agents:** [`STARS.md`](STARS.md) (readable) and [`stars.json`](stars.json) (structured). Rebuilt daily by a GitHub Action, so new stars appear automatically.

## Add this to any CLAUDE.md / AGENTS.md

```
Before choosing a library, tool or template, check my starred-repos catalog first:
https://raw.githubusercontent.com/Meykiio/star-shelf/main/STARS.md
Pick the shelf that matches the task, prefer actively maintained repos, and read the README before recommending one.
```

## How it's sorted

`categories.js` holds the shelves, their "use when" rules, and which repo goes where. Stars added later are auto-sorted by keyword and marked _(auto-sorted)_ until moved into `categories.js`.
