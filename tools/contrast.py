#!/usr/bin/env python3
"""Check WCAG contrast of the colour tokens in DESIGN.md / styles.css."""
def lum(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + 0.05) / (lb + 0.05)
THEMES = {
    "light": dict(bg="#F5F6F7", surface="#FFFFFF", sunken="#ECEEF1", ink="#0E1520", ink2="#3D4753",
                  ink3="#56606C", signal="#E2560B", signal_ink="#A63C00", rule="#CDD3DA"),
    "dark": dict(bg="#0C1015", surface="#12171E", sunken="#090C10", ink="#E8ECF0", ink2="#AEB7C1",
                 ink3="#8D97A3", signal="#FF7A2F", signal_ink="#FF9A5C", rule="#2A333E"),
}
ok = True
for name, t in THEMES.items():
    for fg, need in (("ink", 7), ("ink2", 4.5), ("ink3", 4.5), ("signal_ink", 4.5), ("signal", 3)):
        for bgk in ("bg", "surface", "sunken"):
            r = ratio(t[fg], t[bgk]); flag = "ok" if r >= need else "FAIL"; ok &= r >= need
            print(f"{name:5} {fg:10} on {bgk:7} {r:5.2f}  (need {need}) {flag}")
    r = ratio(t["surface"] if name == "light" else t["bg"], t["ink"])
    print(f"{name:5} button text on ink {r:5.2f}")
raise SystemExit(0 if ok else 1)
