# fmfsa.github.io

Personal academic website of Francisco Madaleno — PhD candidate at the Technical University of Denmark (Machine Learning for Smart Mobility group), working on causality and machine learning.

Plain static site, no build step:

- `index.html` — home (hero, about, research interests, selected publications, news)
- `publications.html` — peer-reviewed papers, preprints, and talks
- `style.css` — all styling (design tokens in `:root`)
- `assets/` — headshot, publication figures, CV PDF, and the network-to-abstraction animation

The page background is white; publication cards use the original cream (`--cream`).
The SVG animation moves from isolated nodes to a neural network, then a causal DAG whose nodes merge into an abstraction. The script in `assets/research-graph.js` supports pause/play, respects reduced-motion preferences, and stops updating when offscreen.

## Local preview

```
python3 -m http.server 8000
```

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which publishes the repo root to the `gh-pages` branch served by GitHub Pages at https://fmfsa.github.io/.

## CV

`cv/index.html` is the source of the CV. To regenerate `assets/Francisco-Madaleno-CV.pdf` after editing it (A4, two pages, footer from CSS `@page` margin boxes; needs Chrome 131 or later):

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf=assets/Francisco-Madaleno-CV.pdf "file://$PWD/cv/index.html"
```

Then upload the new PDF to the Google Drive CV file with "Manage versions" (so its ID stays the same). `.github/workflows/update-cv.yml` runs daily (and on manual dispatch): it downloads that Drive file and, if it differs from `assets/Francisco-Madaleno-CV.pdf`, commits it and redeploys, so a PDF committed here without updating Drive is overwritten by the Drive copy. The file must stay shared as "Anyone with the link: Viewer".
