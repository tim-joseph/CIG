# Project website

Static project page for *CIG: Exploration via Conditional Information Gain* (NeurIPS 2026),
served via GitHub Pages by `.github/workflows/pages.yml` on every push to `main` that touches `site/`.

```
site/
  index.html          the page (pre-built; this is what is served)
  assets/             fonts, images, videos, AntMaze trajectory data
  source/
    index.src.html    the page with LaTeX \( … \) / \[ … \] instead of rendered formulas
    logos.json        FZI / KIT logo SVG paths, inlined at build time
    build.js          renders the formulas to MathJax SVG and writes site/index.html
```

## Editing

Plain text and layout changes can go straight into `index.html`. If you change a formula, edit
`source/index.src.html` and rebuild (keep the two files in sync, as the build overwrites `index.html`):

```sh
npm install --no-save mathjax-full@3.2.2
node site/source/build.js
```

## Preview locally

```sh
python3 -m http.server -d site 8000   # then open http://localhost:8000
```
