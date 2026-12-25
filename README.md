# axeldurham.com

A notebook, drawn as West Texas from a window seat. Every note is a field. Notes are Markdown files, [Eleventy](https://www.11ty.dev) turns them into pages, and pushing to GitHub deploys them.

## Write a note

Add a file to `src/notes/`. The file name becomes the address: `my-idea.md` is `/notes/my-idea/`. If it has pictures, make a folder and put them together: `src/notes/my-idea/my-idea.md` and `src/notes/my-idea/plot.png`.

```markdown
---
title: What I found
description: One line, shown in lists and link previews.
date: 2026-12-23
stage: idea
draft: true
---

Write here.
```

| Field | What it does |
| --- | --- |
| `stage` | `idea`, `growing` or `done`. Sets the color of the field. |
| `draft` | `true` keeps the note off the live site. Delete the line to publish. |
| `short` | Optional. A shorter title for the label on the map. |
| `field` | Optional number. Picks which field the note grows. Without it, the file name decides. |
| `elsewhere` | Optional. Links at the end, such as `LessWrong: https://...` on an indented line below. |
| `canonical` | Optional. Set it only if the original lives on another site. |
| `scripts` | Optional. Modules in `src/assets/js/` to load, such as `[figures/patch-grid.js]`. |

In the text:

- `$x$` and `$$x$$` are math (KaTeX).
- ` ```python ` blocks are highlighted.
- `[^1]` makes a footnote.
- `![alt text](plot.png "Caption")` on its own line makes a captioned figure.
- HTML works, including custom elements. `src/assets/js/figures/patch-grid.js` is an example of an interactive figure.

A draft's text stays off the site, but pictures next to it are still copied, and everything in a public repository can be read on GitHub.

## See it

```sh
npm install
npm start       # http://localhost:8080, drafts included
npm run build   # exactly what gets deployed, in _site/
```

## Deploy

`.github/workflows/deploy.yml` builds and deploys on every push to `main` or `master`. Set up once:

1. In the repository, open Settings, then Pages. Under "Build and deployment", set Source to **GitHub Actions**.
2. On the same page, set Custom domain to `axeldurham.com`.
3. At the domain's DNS provider, replace the `A` records for `@` with the four below, delete any `AAAA` record for `@`, and replace the `www` record with a `CNAME` to `axel-durham.github.io`. Leave the other records alone.

   ```
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
   ```

4. When the DNS check passes, tick **Enforce HTTPS**.

## Where things are

| Path | What |
| --- | --- |
| `src/_data/site.js` | Name, links, stages |
| `src/index.njk` | Home page |
| `src/assets/site.css` | Page colors and layout, including how many tiles fit at each width and where notes sit on the map |
| `src/assets/js/palettes.js` | Map colors, measured from images of O'Keeffe's *Untitled (Red and Yellow Cliffs)* and *Light Coming on the Plains No. II* |
| `src/assets/js/land.js` | Plants and draws the tiles. `anyKind()` sets how often each one turns up |
| `src/assets/js/shader.js` | The paint itself, one WebGL shader |
| `src/assets/js/home.js` | The map: replanting, turbines, day to night |
