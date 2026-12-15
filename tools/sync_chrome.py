#!/usr/bin/env python3
"""Write the shared <head> block, header and footer into every page.

Each page keeps its own <title>, description and Open Graph tags. Between the markers

    <!-- chrome:head -->   ... <!-- /chrome:head -->
    <!-- chrome:header --> ... <!-- /chrome:header -->
    <!-- chrome:footer --> ... <!-- /chrome:footer -->

this script replaces the content. Run it from the repository root after changing
navigation, the release or styles.css. The CSS query tracks the file contents:

    python3 tools/sync_chrome.py

A nav item appears only when its page exists, so bugs.html and forecast.html join the menu when they land.
Pages under review/ports/ are synced too, with links rewritten to the site root.
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
RELEASE = "v1.8.4"
REPO = "https://github.com/Xassemblianist/CPPWRF"

NAV = [
    ("index.html", "Overview"),
    ("verification.html", "Verification"),
    ("performance.html", "Performance"),
    ("bugs.html", "Bugs"),
    ("forecast.html", "Forecast"),
    ("docs.html", "Docs"),
    ("cite.html", "Cite"),
]

HEAD = """<!-- chrome:head -->
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#091322" media="(prefers-color-scheme: dark)">
  <link rel="icon" type="image/png" href="{p}assets/favicon.png">
  <link rel="apple-touch-icon" href="{p}assets/mark.png">
  <link rel="preload" href="{p}assets/fonts/ibm-plex-sans-latin-standard-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{p}assets/fonts/ibm-plex-mono-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{p}styles.css?v={css_version}">
  <script>document.documentElement.className="js";try{{var t=localStorage.getItem("cppwrf-theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}}catch(e){{}}</script>
  <script src="{p}assets/site.js" defer></script>
  <!-- /chrome:head -->"""

SUN = ('<svg class="sun" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="3.5" '
       'fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 1.5v2.5M10 16v2.5M1.5 10H4M16 10h2.5M4 4l1.8 1.8'
       'M14.2 14.2 16 16M4 16l1.8-1.8M14.2 5.8 16 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>')
MOON = ('<svg class="moon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 '
        '4.5a6.5 6.5 0 1 0 8.1 8.1Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>')


def header(page, p):
    items = []
    for href, text in NAV:
        if not ((ROOT / href).exists() or href == page):
            continue
        cur = ' aria-current="page"' if href == page else ""
        items.append(f'        <li><a href="{p}{href}"{cur}>{text}</a></li>')
    nav = "\n".join(items)
    return f"""<!-- chrome:header -->
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="shell head-bar">
    <a class="brand" href="{p}index.html"><img class="mark-light" src="{p}assets/mark-64.png" alt="" width="60" height="64"><img class="mark-dark" src="{p}assets/mark-dark-64.png" alt="" width="64" height="64"><span class="brand-word">CPPWRF</span></a>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul>
{nav}
      </ul>
    </nav>
    <div class="head-tools">
      <a class="version" href="{REPO}/releases/tag/{RELEASE}" title="Latest release">{RELEASE}</a>
      <button class="icon-btn theme-toggle" type="button" aria-label="Switch colour theme">{SUN}{MOON}</button>
      <button class="icon-btn menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
    </div>
  </div>
</header>
<!-- /chrome:header -->"""


def footer(page, p):
    pages = "\n".join(
        f'          <li><a href="{p}{href}">{text}</a></li>' for href, text in NAV if (ROOT / href).exists() or href == page)
    return f"""<!-- chrome:footer -->
<footer class="site-footer">
  <div class="shell">
    <div class="foot-grid">
      <div>
        <p class="foot-brand"><img class="mark-light" src="{p}assets/mark-64.png" alt="" width="60" height="64"><img class="mark-dark" src="{p}assets/mark-dark-64.png" alt="" width="64" height="64">CPPWRF</p>
        <p>A C++20/CUDA port of WRF-ARW v4.8.0 for OpenMP CPUs and NVIDIA GPUs.</p>
        <p>Ömer Kaan Yılmaz · Türkiye<br><a href="mailto:omer@cppwrf.org">omer@cppwrf.org</a></p>
      </div>
      <nav aria-label="Site">
        <h2>Site</h2>
        <ul>
{pages}
        </ul>
      </nav>
      <nav aria-label="Project">
        <h2>Project</h2>
        <ul>
          <li><a href="{REPO}">Source on GitHub</a></li>
          <li><a href="{REPO}/releases/tag/{RELEASE}">Release {RELEASE}</a></li>
          <li><a href="https://doi.org/10.5281/zenodo.24442751">Zenodo archive</a></li>
          <li><a href="{REPO}/blob/main/docs/LICENSING.md">Licensing</a></li>
          <li><a href="https://github.com/sponsors/Xassemblianist">Sponsor</a></li>
          <li><a href="{p}cite.html">Cite</a></li>
        </ul>
      </nav>
    </div>
    <div class="foot-legal">
      <p>CPPWRF is free software under GPL-3.0-or-later. The included AER RRTMG/RRTM and UCAR Noah-MP material retains its upstream no-sale terms; see <a href="{p}cite.html#license">License</a>.</p>
      <p>WRF was developed at NCAR, operated by UCAR. WRF® is a registered trademark of UCAR. CPPWRF is independent of NCAR and UCAR.</p>
    </div>
  </div>
</footer>
<!-- /chrome:footer -->"""


def sync(path, page, prefix, css_version):
    text = path.read_text(encoding="utf-8")
    for name, block in (("head", HEAD.format(p=prefix, css_version=css_version)), ("header", header(page, prefix)),
                        ("footer", footer(page, prefix))):
        pat = re.compile(rf"<!-- chrome:{name} -->.*?<!-- /chrome:{name} -->", re.S)
        if not pat.search(text):
            print(f"skipped {path.relative_to(ROOT)}: no chrome:{name} markers")
            return
        text = pat.sub(lambda m: block, text)
    path.write_text(text, encoding="utf-8")
    print("synced", path.relative_to(ROOT))


def main():
    css_version = hashlib.sha256((ROOT / "styles.css").read_bytes()).hexdigest()[:12]
    for f in sorted(ROOT.glob("*.html")):
        prefix = "/" if f.name == "404.html" else ""
        sync(f, f.name, prefix, css_version)
    for f in sorted((ROOT / "review" / "ports").glob("*.html")):
        sync(f, f.name, "/", css_version)


if __name__ == "__main__":
    main()
