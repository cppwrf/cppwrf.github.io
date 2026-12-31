# CPPWRF project website

Static website for [cppwrf.org](https://cppwrf.org/) in the `cppwrf/cppwrf.github.io` repository.

Open `index.html` in a browser, or serve the repository root locally.

```sh
python3 -m http.server --bind 127.0.0.1 8000
```

For GitHub Pages, publish from the repository branch and its root directory. The root includes `.nojekyll` so GitHub Pages can serve the files directly. The site uses static HTML, one stylesheet, a small script (`assets/site.js`: theme toggle and phone menu), local images and self-hosted fonts: IBM Plex Sans and IBM Plex Mono, and Sora (SIL OFL 1.1, licences in `assets/fonts/`), and XASMFont, the laboratory's own display font. No third-party requests.

The design system is described in [DESIGN.md](DESIGN.md). The header, footer and shared `<head>` block are written into every page by `tools/sync_chrome.py`; run it after changing the navigation or the release version. **It still holds the previous header and footer: update its templates to the ones in `docs.html` before running it.**

```sh
python3 tools/sync_chrome.py
```

`tools/contrast.py` checks the colour tokens against WCAG AA, and `tools/shoot.py` takes full-page screenshots with headless Chrome (desktop and phone, light and dark) into `review/`.

Documentation links follow the `main` branch of [CPPWRF](https://github.com/Xassemblianist/CPPWRF/tree/main/docs); release links and verification cover [CPPWRF v1.8.6](https://github.com/Xassemblianist/CPPWRF/releases/tag/v1.8.6). The performance page headlines the 7 December 2026 full-node comparison (measured on CPPWRF v1.8.1 on one RTX PRO 6000 Blackwell vs WRF v4.8.0 on a full 176-vCPU GCP `c3-highcpu-176` node) and keeps the earlier 24-core Colab G4 benchmarks (v1.6.1 and v1.4.0) as historical reference.
