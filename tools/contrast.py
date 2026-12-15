#!/usr/bin/env python3
"""Check WCAG AA contrast directly against the shared styles.css palettes."""
from pathlib import Path
import re


def lum(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(x * 2 for x in h)
    channels = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    r, g, b = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in channels]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    low, high = sorted((lum(a), lum(b)))
    return (high + 0.05) / (low + 0.05)


def palette(css, selector):
    block = css.split(selector + " {", 1)[1].split("}", 1)[0]
    return dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]+);", block))


css = (Path(__file__).resolve().parent.parent / "styles.css").read_text(encoding="utf-8")
light = palette(css, ":root")
dark = palette(css, ':root[data-theme="dark"]')
if dark != palette(css, ':root:not([data-theme="light"])'):
    raise SystemExit("The system and manual dark palettes differ")

# Contrast is symmetric, so the signal / bg check covers badges and buttons too.
pairs = [(fg, bg, 4.5)
         for fg in ("ink", "ink-2", "ink-3", "signal-ink", "signal")
         for bg in ("bg", "surface", "sunken")]
pairs += [("panel-ink", "panel", 4.5), ("panel-label", "panel", 4.5)]
pairs += [(fg, bg, 3) for fg in ("control", "pass") for bg in ("bg", "surface")]

ok = True
for name, colours in (("light", light), ("dark", {**light, **dark})):
    for fg, bg, need in pairs:
        value = ratio(colours[fg], colours[bg])
        ok &= value >= need
        flag = "ok" if value >= need else "FAIL"
        print(f"{name:5} {fg:12} on {bg:7} {value:5.2f}  (need {need}) {flag}")
raise SystemExit(0 if ok else 1)
