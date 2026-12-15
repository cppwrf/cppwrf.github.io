# Concept A — Scientific instrument

## Concept in five lines

1. Put the model, reference build and tolerance rule in the opening view.
2. Draw wind, grid and terrain as three layers of one weather model.
3. Give the three current verification results a common baseline.
4. Show why zero matters with two binary64 strips and their all-zero XOR.
5. Keep the scope of each result visible, including the legs that did not run.

## Original home page design

- The homepage uses a white and navy surface with cobalt rules and controls. The orange sample line connects the three layers of the hand-drawn SVG. This is a decorative schematic, independent of the measured results.
- The verification section pairs the counts with a dark bit display. The FP64 note emphasizes the ten unrun legs. The deprecated build has its own entry. On small screens each current count sits next to its label and directly above its conditions.
- The performance section separates the timing chart from the verification evidence. Its full benchmark conditions span the page beneath it. The workflow and resource links use the same grid and section numbering.

## Shared design

All seven pages load one `styles.css`. It combines the approved home page design from `concept.css` with the local font declarations, layout and components the rest of the site uses. The shared header, current-page indicator, version link, theme switch, navigation and footer use the same rules everywhere. The page introductions share the pale grid and striped label. Section numbers use the home page’s cobalt badges.

Run `python3 tools/sync_chrome.py` after editing the stylesheet, navigation or release. The script writes the first 12 hex characters of the stylesheet’s SHA-256 digest into the CSS query on each page. The header and footer still come from the same script. The 404 page keeps root-relative paths.

| Page | Changes |
| --- | --- |
| `index.html` | Removed the separate stylesheet link. The body, illustration, binary comparison and `assets/hero.js` are unchanged. Only this page loads the animation. |
| `performance.html` | Aligned four benchmark figures with their conditions. Reused the home speed-up chart styles. Styled the table captions, numeric columns, ratios, disclosures and cost note. Historical plots retain a white background in both themes. |
| `verification.html` | Matched the three current results to the home page and separated the deprecated build. Paired release headings with their coverage notes, then stacked them on phones. Kept the comparison column separate from the home page comparison grid. |
| `docs.html` | Paired the prerequisites with the build example. Styled the numbered forecast steps and aligned guide names with filenames. Long commands wrap inside the navy code panel. |
| `cite.html` | Set the DOI list beside the BibLaTeX panel on wide screens. Styled the license notice and aligned the related project heading with the other sections. |
| `bugs.html` | Paired each of the six findings with its upstream status. On narrow screens the status follows the evidence in reading order. |
| `404.html` | Applied the shared introduction, static grid, typography and primary and secondary buttons. Retained both recovery destinations. |

## Offline checks for this update

- Compared each page with a copy taken before editing. Full text matched after whitespace normalization. All 275 anchor labels and destinations matched in order, including duplicates. All 154 local anchor targets resolved, including fragments. External destinations were compared as strings.
- All 18 tables and both preformatted code blocks matched their original markup. Checked each of the 683 mobile cell labels against its column heading, including the tables in the seven disclosures.
- Parsed all seven pages with the HTML5 parser. No errors were reported. Each page has one H1, unique IDs and valid local SVG and ARIA references. The home page body, scripts, shared headers and footers matched the originals.
- Ran the sync tool twice and confirmed byte-identical HTML on the second run. In a separate copy inside the working directory, changing the CSS changed only the stylesheet query line on each page. Also checked the root prefix for a nested review page.
- Updated `tools/contrast.py` to read the palettes from CSS and compare manual and system dark mode. All 42 tested pairs passed. Minimum text contrast was 5.56:1 in light mode and 6.72:1 in dark mode. The lowest tested control contrast was 3.49:1.
- Checked the no-script navigation, system theme rules, native disclosures, wrapping code and stacked table rules in the source. Exercised the existing theme toggle, menu and Escape handler with simulated DOM and storage objects across eight combinations of system theme and saved preference.
- At 375 px the content width is 337.5 px. Using the bundled fonts and CSS spacing, the header controls including the brand need about 291 px. The widest no-script navigation link needs about 93 px in a 112.5 px column. The longest benchmark figure needs about 126 px of 150 px. The two recovery buttons together need about 307 px.
- **Browser verification remains open.** Chrome stopped at a sandbox restriction during startup and the approval request failed. Firefox also stopped before rendering. These checks cannot confirm actual scroll width at 375 px, keyboard behavior in a browser or the rendered appearance of both themes.
- `git diff --check` passed. No network requests, new dependencies or commits were needed.

## Earlier home page checks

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

## Tolerance 0 animation

Both inputs and their hex values fade in together at full height. The XOR fills left to right, then the check appears and stays still. The sequence runs once in about 2.45 seconds. Verified timing, hidden-tab pause and reduced motion with a simulated frame clock. The no-script HTML is unchanged.
