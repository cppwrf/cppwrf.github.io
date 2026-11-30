# CPPWRF project website

Static website for [cppwrf.org](https://cppwrf.org/) in the `cppwrf/cppwrf.github.io` repository.

Open `index.html` in a browser, or serve the repository root locally.

```sh
python3 -m http.server --bind 127.0.0.1 8000
```

For GitHub Pages, publish from the repository branch and its root directory. The root includes `.nojekyll` so GitHub Pages can serve the files directly. The site uses static HTML, CSS, a small header script, local images, system fonts and bundled Sora (SIL OFL 1.1).

Release documentation links point to [CPPWRF v1.6.2](https://github.com/Xassemblianist/CPPWRF/tree/v1.6.2). Verification covers v1.6.2. The performance page shows v1.6.1 GPU timings against the v1.2.1 WRF baseline and the v1.4.0 benchmark tables and figures.
