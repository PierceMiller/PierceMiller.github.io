# Pierce Miller — piercemiller.github.io

Personal portfolio and side-project site for Pierce Miller, Senior IT Support
Analyst in Auckland, NZ. Live at **https://piercemiller.github.io/** and
hosted with GitHub Pages straight from this repository — no build step.

The homepage is a dark, one-page portfolio: hero, about, a homelab showcase
("The Lab"), off-duty photos, and a "leave me a message" contact widget.

## Repository structure

| Path                 | What it is                                                              |
| -------------------- | ----------------------------------------------------------------------- |
| `index.html`         | Homepage markup (hero, about, lab, off duty, contact)                   |
| `style.css`          | All homepage styles                                                     |
| `script.js`          | Homepage behaviour (nav clock, mobile nav, scroll reveals, lab stats)   |
| `lab.html`           | Homelab diagram page, embedded in the homepage as an iframe             |
| `lab.css`            | Styles for the homelab diagram                                          |
| `lab-stats.json`     | Discreet lab chips data (services, photos, domains blocked, open ports) |
| `chatbox/`           | "Leave me a message" widget (`chatbox-style.css`, `chatbox-script.js`)  |
| `images/`            | Image assets                                                            |
| `Resume.pdf`         | Downloadable CV linked from the nav and contact section                 |
| `tools/`             | `update-lab-stats.py` — refreshes `lab-stats.json` and fallback chips   |
| `selah/`             | Selah, a Bible-learning web app (see `selah/README.md`)                 |
| `151-pokedex/`       | 151 Pokédex browser                                                     |
| `music player/`      | Browser-based music player experiment                                   |
| `pokemon-animation/` | Pokémon animation experiment                                            |
| `projects/`          | Older project copies/experiments                                        |

## Editing the homepage

Markup, styles and behaviour are kept in separate files:

- **Content/structure** → `index.html` (and `lab.html` for the diagram)
- **Look and layout** → `style.css` (and `lab.css` for the diagram)
- **Interactions** → `script.js`; the message widget lives in `chatbox/`

Homepage code is formatted with [Prettier](https://prettier.io/) (print width
100, 2-space indent), e.g.:

```sh
npx prettier --write --print-width 100 --tab-width 2 \
  index.html style.css script.js lab.html lab.css
```

One known wart: the off-duty photos and videos are embedded in `index.html`
as base64 data URIs, which makes the file ~1.7 MB with some very long lines.
Moving them into `images/` as real files is a worthwhile future cleanup.

Lab chips are driven by `lab-stats.json`; `script.js` fetches it at load and
falls back to the values hard-coded in `index.html`. Refresh both with
`tools/update-lab-stats.py`. Keep the stats discreet — services, photos,
domains blocked and open ports only.

## Running locally

It's a static site, so any static file server works:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

(VS Code Live Server is also configured in `.vscode/settings.json`, port 5501.)

## Deployment and workflow

- `master` is production: GitHub Pages serves it at
  https://piercemiller.github.io/.
- Changes are built on a **draft branch first** and previewed before merging,
  e.g. `https://raw.githack.com/PierceMiller/PierceMiller.github.io/<commit>/index.html`
  pinned to the exact commit being reviewed.
- Merging a branch into `master` is the deploy step, and only happens once
  the preview has been checked (desktop, tablet and phone widths) and
  approved.
