# Concept A — Scientific instrument

## Concept in five lines

1. Put the model, reference build and tolerance rule in the opening view.
2. Draw wind, grid and terrain as three layers of one weather model.
3. Give the three current verification results a common baseline.
4. Show why zero matters with two binary64 strips and their all-zero XOR.
5. Keep the scope of each result visible, including the legs that did not run.

## What changed

- The homepage uses a white and navy surface with cobalt rules and controls. The orange sample line connects the three layers of the hand-drawn SVG. This is a decorative schematic, independent of the measured results.
- The verification section pairs the counts with a dark bit display. The FP64 note emphasizes the ten unrun legs. The deprecated build has its own entry. On small screens each current count sits next to its label and directly above its conditions.
- The performance section separates the timing chart from the verification evidence. Its full benchmark conditions span the page beneath it. The workflow and resource links use the same grid and section numbering.
- Only `index.html` loads `concept.css`. The link follows the generated head block so a chrome sync preserves it. Shared styles, scripts, fonts, navigation, footer and other pages remain unchanged. No build step or new JavaScript is required.

## Self-checks

- Compared with the original `index.html` at `HEAD`. All 167 checked text blocks matched, including duplicate occurrences. All 38 anchor labels and destinations matched. All 26 local links resolved, including fragments. External links were compared offline.
- The HTML5 parser reported no errors. IDs were unique, SVG references and ARIA references resolved, and the page retained one H1 and a logical H2 structure. The benchmark table matched the original.
- Reconstructed each 64-bit row from its cells. Both inputs matched `0x4072026666666666` and the XOR matched zero. Rendered the SVG separately for visual inspection.
- Minimum calculated contrast across the tested text and background combinations was 4.72:1 in light mode and 6.72:1 in dark mode. The two bit states measured 4.17:1 against each other. Keyboard focus uses a 3 px outline. The existing reduced-motion rule and visible no-script navigation remain in effect.
- Checked widths at 375 px using the local fonts and CSS spacing. The title and sketch require about 324 px of 337.5 px available. The longest binary line needs about 251 px of 303.5 px. Also checked the controls, navigation, plot, command names and DOI.
- **Browser check outstanding.** The sandbox blocked headless Chrome, the approval request failed, and Firefox stopped before rendering. Font measurements cannot confirm actual browser overflow, keyboard operation or the final appearance of either theme.
- `git diff --check` passed. No commits were made.

## Suggested copy edits, left unapplied

- For “535/535 of 545 RRTMG legs”, consider “535 of 545 RRTMG legs ran. All 535 passed.” This makes the coverage denominator clear at a glance.
- Replace “next GPU proof” with “next GPU verification run” to match the section terminology.
