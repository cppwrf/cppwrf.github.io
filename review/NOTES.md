# Redesign review notes (branch `claude/redesign-2399a0`)

## What changed

- **New visual system**, written down in [`DESIGN.md`](../DESIGN.md): "the reference sheet". Cool neutral greys,
  one signal orange taken from the diamond in the CPPWRF mark, IBM Plex Sans (variable, slightly condensed
  headings) and IBM Plex Mono for every number, Sora kept for the wordmark. Three motifs: a 64-bit
  IEEE 754 strip with an all-zero XOR row ("tolerance 0"), a synthetic isobar field behind page heads
  (`assets/isobars.svg`, CSS mask, theme-coloured), and ruler-style section heads with mono indices.
- **Light and dark themes** follow the system setting; a header button switches and remembers the choice.
  The brand mark swaps to `mark-dark` in dark mode. Matplotlib figures sit on a white plate in both themes.
- **All pages rebuilt**: `index`, `verification`, `performance`, `docs`, `demo`, `cite`, `404`.
  - Home: hero with scoped claim and bit readout; v1.6.2 verification ledger; v1.6.1 G4 speed-up chart
    (an accessible HTML table drawn as bars) with a full conditions block; WRF file workflow; resource index;
    CPPMPAS.
  - Verification: results ledger, method as a definition grid plus a build→reference table, coverage,
    known limits as a numbered register.
  - Performance: every table and figure kept; the v1.6.1 bar chart added above its table.
  - Docs, Demo, Cite: same facts, rail layout, code blocks with labels, licence and NCAR/UCAR notice.
- **Shared chrome** (head block, header, footer) is generated into each page by `tools/sync_chrome.py`
  between `<!-- chrome:… -->` markers. Nav items for **Bugs** and **Forecast** appear automatically when
  `bugs.html` / `forecast.html` exist at the root. The release version lives in one constant there.
- **Footer** now carries contact (`omer@cppwrf.org`), "Ömer Kaan Yılmaz · Türkiye", the GPL/no-sale note
  and the NCAR/UCAR notice on every page.
- **Unreleased pages restyled** in `review/ports/` (`noindex`, `<base href="/">`): `bugs.html` (content copied
  unchanged from the main checkout's working copy on 2026-11-30) and `forecast.html` (from branch
  `forecast-page`, with its `forecast.js` copied unchanged; works with `?sample=1` locally). To publish
  either: move it to the root, drop the `<base>`/`robots` lines (and for forecast point the script at
  `assets/forecast.js`), run `python3 tools/sync_chrome.py`.
- **Performance/privacy**: fonts self-hosted (≈ 200 kB for all files, about 110 kB loaded by a typical page; Latin + Latin Extended subsets; Sora cut to a
  5 kB A–Z subset); no third-party requests. `assets/header.js` replaced by `assets/site.js` (theme + menu).
- **Accessibility**: skip link, visible focus ring, 44 px targets, `aria-expanded` menu with Escape to close,
  nav visible without JavaScript, reduced-motion rule, table captions and scoped headers, stacked
  key/value tables on phones. `tools/contrast.py`: all text tokens pass WCAG AA in both themes.

## Checks run

- Every number, version, commit, DOI and link in the old six pages is present in the new ones (token and
  link diff against `HEAD`: nothing missing).
- No horizontal overflow at 320, 390, 768, 1024, 1440 and 1920 px on all pages and both ports.
- Phone menu, theme toggle, `localStorage` persistence and keyboard focus tested in a browser.
- Screenshots: `review/<page>-<desktop|phone>-<light|dark>.png` (1440 px and 390 px @2x, full page,
  256-colour PNG to keep the repo small).

## Facts and points to confirm

- No fact was added beyond the current site, the CPPWRF README and release notes. New copy that is my
  wording rather than a quote: "One source tree for OpenMP CPUs and NVIDIA GPUs, in FP64 or FP32" (README),
  "`cppwrf-check` reports which namelist options are ported" (README), and the tolerance-0 illustration
  (the bit pattern of 288.15 is labelled as an illustration, not a model value).
- External links were carried over, not re-fetched; they were not checked online in this session.
- The site still describes **v1.6.2**. For v1.7.0: change `RELEASE` in `tools/sync_chrome.py`, update the
  version-specific text and links in the pages (ledger counts, docs links pinned to the tag, BibLaTeX), re-run
  the script.
- `assets/og-card.png` is unchanged (old navy card). It still matches the mark; a new card in this style is
  a small follow-up.
- The main checkout has uncommitted nav edits adding `bugs.html` to the old headers. Those headers are replaced
  here; after merging, the script adds Bugs to the nav once `bugs.html` is in the root.
- `review/` is inside the site root; if the branch is merged as-is it will be published at
  `cppwrf.org/review/` (ports are `noindex`, `robots.txt` disallows `/review/`). Remove or move it before deploying if that is unwanted.
