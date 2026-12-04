# CPPWRF project website

Static website for [cppwrf.org](https://cppwrf.org/) in the `cppwrf/cppwrf.github.io` repository.

Open `index.html` in a browser, or serve the repository root locally.

```sh
python3 -m http.server --bind 127.0.0.1 8000
```

For GitHub Pages, publish from the repository branch and its root directory. The root includes `.nojekyll` so GitHub Pages can serve the files directly. The site uses static HTML, one stylesheet, a small script (`assets/site.js`: theme toggle and phone menu), local images and self-hosted fonts: IBM Plex Sans and IBM Plex Mono, and Sora for the wordmark (all SIL OFL 1.1, licences in `assets/fonts/`). No third-party requests.

The design system is described in [DESIGN.md](DESIGN.md). The header, footer and shared `<head>` block are written into every page by `tools/sync_chrome.py`; run it after changing the navigation or the release version:

```sh
python3 tools/sync_chrome.py
```

`tools/contrast.py` checks the colour tokens against WCAG AA, and `tools/shoot.py` takes full-page screenshots with headless Chrome (desktop and phone, light and dark) into `review/`.

Release documentation links point to [CPPWRF v1.7.4](https://github.com/Xassemblianist/CPPWRF/tree/v1.7.4). Verification covers v1.7.4. The performance page shows v1.6.1 GPU timings against the v1.2.1 WRF baseline and the v1.4.0 benchmark tables and figures.
