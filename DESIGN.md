# cppwrf.org design system

## Direction: the reference sheet

CPPWRF's one claim that no other WRF port makes is that, in verified configurations, its output is
**equal to WRF's, bit for bit**. The site is designed like the documents that sit next to an instrument:
a calibration sheet, a synoptic chart, a well-set technical report. It should feel exact, quiet and dense,
and every number on it should carry its conditions.

Three motifs, used sparingly:

1. **The bit strip.** IEEE 754 values drawn as rows of 64 (or 32) cells — sign, exponent, mantissa. Two equal
   rows and an all-zero XOR row state "tolerance 0" without adjectives. Used once, in the home hero.
2. **Isobars.** A decorative surface-pressure field (`assets/isobars.svg`, synthetic, `aria-hidden`) drawn in
   hairlines behind the home hero and page heads. It is applied as a CSS mask so it takes the theme colour.
3. **The ruler.** Section heads sit on a hairline with tick marks, like the axis of a chart, and carry a
   mono index (`01`, `02`, …) and a short label.

What the site never does: gradients, glass, drop shadows for depth, emoji or icon rows, rows of identical
rounded cards, hype words, a cream "editorial" palette, animated counters, scroll-triggered effects.

## Colour

Neutral, cool greys with one signal colour taken from the diamond in the CPPWRF mark. The navy and cyan of
the mark stay inside the mark.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F5F6F7` | `#0C1015` | page |
| `--surface` | `#FFFFFF` | `#12171E` | tables, code, panels |
| `--sunken` | `#ECEEF1` | `#090C10` | table heads, inline code |
| `--ink` | `#0E1520` | `#E8ECF0` | text, headings |
| `--ink-2` | `#3D4753` | `#AEB7C1` | secondary text |
| `--ink-3` | `#56606C` | `#8D97A3` | labels, captions (≥ 4.5:1 on `--bg` and `--surface`) |
| `--rule` | `#CDD3DA` | `#2A333E` | borders, rules |
| `--hair` | `#E2E6EA` | `#1B222A` | table row lines, graticule |
| `--signal` | `#E2560B` | `#FF7A2F` | bars, ticks, focus, active nav, underline of links |
| `--signal-ink` | `#A63C00` | `#FF9A5C` | the rare text in the signal colour (≥ 4.5:1) |

Rules: `--signal` appears at most a few times per screen. It marks the one thing to look at (the FP32
identity series in a chart, the current nav item, the XOR row, a focus ring). Body links are ink-coloured
with a signal underline. Text colour pairs meet WCAG AA; checked in `tools/contrast.py`.

The light theme follows `prefers-color-scheme`; the header toggle sets `data-theme` on `<html>` and stores the
choice in `localStorage` (with try/catch). Matplotlib figures are white and keep a white plate in dark mode.

## Type

Two families, self-hosted from `assets/fonts/` (SIL OFL 1.1, `assets/fonts/OFL-IBM-Plex.txt`; Sora: `OFL.txt`),
Latin and Latin Extended subsets so that *Yılmaz* and *Türkiye* render in the face. No requests to font CDNs:

- **IBM Plex Sans** (variable: weight 100–700, width 75–100 %) — text and headings. Headings use a slightly
  condensed width (`font-stretch: 88%`) for an instrument-label feel.
- **IBM Plex Mono** 400/500/600 — numbers, versions, commits, code, labels, the ruler indices.
- **Sora** stays for the CPPWRF wordmark only (existing brand), subset to A–Z (`sora-wordmark.woff2`, 5 kB).

Scale (fluid between 360 px and 1280 px viewports):

| Role | Size | Weight / width | Line height | Tracking |
|---|---|---|---|---|
| Display (home h1) | `clamp(3rem, 8vw, 5.5rem)` | 600 / 82 % | 0.95 | −0.03em |
| Page title (h1) | `clamp(2.25rem, 5vw, 3.5rem)` | 600 / 85 % | 1.0 | −0.025em |
| h2 | `clamp(1.5rem, 2.8vw, 2.125rem)` | 600 / 88 % | 1.1 | −0.015em |
| h3 | `1.125rem` | 600 / 95 % | 1.3 | −0.005em |
| Lede | `clamp(1.125rem, 1.8vw, 1.3125rem)` | 400 | 1.5 | 0 |
| Body | `1rem` (16 px), `1.0625rem` ≥ 64rem | 400 | 1.6 | 0 |
| Small / caption | `0.875rem` | 400 | 1.5 | 0 |
| Label (mono) | `0.75rem` uppercase | 500 | 1.4 | 0.08em |
| Figure (mono) | `clamp(1.75rem, 3.6vw, 2.75rem)` | 500 | 1.0 | −0.02em |

Numbers in tables use `font-variant-numeric: tabular-nums` and are right-aligned. The multiplication sign is
`×`, ranges use an en dash, versions are written `v1.6.2` in mono.

## Space and layout

- 4 px base. Scale: `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16, `--s5` 24, `--s6` 32, `--s7` 48, `--s8` 64,
  `--s9` 96 px.
- Page width `--page: 78rem` with a 16 px gutter on phones, `clamp(16px, 4vw, 40px)` above.
- **Rail layout** at ≥ 64rem: a section is a 12-column grid; the ruler head spans all columns, the section's
  label/intro sits in columns 1–4 and the content in 5–12, or the content spans 1–12 for wide tables.
  Below 64rem everything stacks in one column.
- Reading measure: 68ch for prose.
- No horizontal page scroll at any width. Wide tables become stacked key/value rows below 50rem
  (`.cell-label` spans) instead of scrolling.

## Components

- **Header**: 56 px bar, mark + wordmark, nav, version tag (`v1.6.2`, mono, links to the release), theme
  toggle. The current page gets an ink label with a 2 px signal underline. Below 56rem the nav collapses into
  a "Menu" disclosure button (`aria-expanded`); without JavaScript the nav stays visible and wraps.
  Nav slots: Overview, Verification, Performance, Bugs, Forecast, Docs, Demo, Cite. Bugs and Forecast appear
  only when their pages exist (`tools/sync_chrome.py` checks the files).
- **Page head**: mono breadcrumb label, h1, lede, then "On this page" links as a mono index row. Isobars at
  low opacity behind it.
- **Ruler section head** (`.sec-head`): mono index + label, h2, tick-mark hairline.
- **Ledger** (`.ledger`): a row of 2–4 measured results; each has a mono figure (`510/510`), a short label
  and the condition line. Hairline separators, no boxes.
- **Bit readout** (`.readout`): three rows of 64 cells, hex value at the right; XOR row in signal.
- **Bar table** (`.bars`): an HTML `<table>` whose numeric cells draw a horizontal bar (CSS custom property
  `--v`) with a dashed 1× reference line. It stays a real table for screen readers.
- **Conditions** (`.conditions`): a two-column `dl` in small type: version, GPU, compiler, WRF build,
  history setting. Every performance number on the site sits next to one.
- **Data table** (`.table-box table`): hairline rows, sunken head, mono numbers, caption as a label.
- **Register** (`.register`): numbered list for known limits and findings, mono numbers in the left margin.
- **Index list** (`.index`): link rows (title, one-line description, mono meta) separated by hairlines —
  used for docs guides and resources instead of cards.
- **Code** (`pre`): surface background, 1 px rule, mono 0.875rem, a mono caption above it.
- **Figure plate** (`.plate`): white plate with 1 px rule for matplotlib PNGs in both themes; caption below.
- **Disclosure** (`details.disclosure`): full-width hairline row with a `+`/`−` marker.
- **Button**: rectangular, 2 px radius, 44 px tall. Primary = ink fill; secondary = 1 px ink outline.
- **Footer**: three columns (project, pages, notices), then the licence and NCAR/UCAR notice in small type.

Radius: 2 px everywhere (inputs, buttons, code). Borders are 1 px; emphasis uses weight or the signal
colour, never shadows.

## Motion

- Only state changes move: colour and underline on hover/focus (120 ms), the menu opening (no animation
  beyond display), the disclosure marker.
- No scroll-linked or entrance animation. `prefers-reduced-motion: reduce` removes all transitions.

## Accessibility

- Skip link first in the tab order; visible 2 px signal focus ring with 2 px offset on every focusable element.
- Touch targets ≥ 44 px in nav, buttons and footer links.
- Decorative SVG/masks are `aria-hidden`; every content image has alt text that states its finding.
- Tables keep `scope` headers and captions; stacked mobile tables keep labels via `.cell-label`.
- Colour is never the only signal: chart series also differ by label and position.

## Files

- `styles.css` — the whole system (tokens → base → layout → components → pages).
- `assets/site.js` — theme toggle, menu button. No other script on content pages.
- `tools/sync_chrome.py` — writes the shared header and footer into every page between
  `<!-- chrome:header -->` / `<!-- chrome:footer -->` markers; run it after changing navigation or the
  release version.
- `tools/contrast.py` — checks the token pairs above.
- `tools/shoot.py` — full-page screenshots (headless Chrome over DevTools; needs `websocket-client`).
- `review/ports/` — the unreleased Bugs and Forecast pages restyled to this system, ready to move to the root.
