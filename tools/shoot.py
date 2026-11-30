#!/usr/bin/env python3
"""Full-page screenshots with headless Chrome over the DevTools protocol (needs websocket-client).

    python3 tools/shoot.py http://127.0.0.1:8765 review index verification forecast=review/ports/forecast.html?sample=1
Writes review/<page>-<desktop|phone>-<light|dark>.png and prints horizontal-overflow checks.
"""
import base64, json, subprocess, sys, tempfile, time, urllib.request
import websocket

BASE, OUT, PAGES = sys.argv[1], sys.argv[2], sys.argv[3:]
VIEWS = {"desktop": (1440, 900, 1, False), "phone": (390, 844, 2, True)}
PORT = 9333
prof = tempfile.mkdtemp()
chrome = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", f"--remote-debugging-port={PORT}",
                           f"--user-data-dir={prof}", "--hide-scrollbars", "about:blank"],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(50):
    try:
        tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json")); break
    except Exception:
        time.sleep(.2)
ws = websocket.create_connection([t for t in tabs if t["type"] == "page"][0]["webSocketDebuggerUrl"], timeout=60)
mid = 0
def cmd(method, **params):
    global mid
    mid += 1; ws.send(json.dumps({"id": mid, "method": method, "params": params}))
    while True:
        m = json.loads(ws.recv())
        if m.get("id") == mid:
            if "error" in m: raise RuntimeError(m["error"])
            return m.get("result", {})
cmd("Page.enable")
try:
    for page in PAGES:
        name, _, path = page.partition("=")
        path = path or f"{name}.html"
        for view, (w, h, scale, mobile) in VIEWS.items():
            for theme in ("light", "dark"):
                cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=scale, mobile=mobile)
                cmd("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": theme}])
                cmd("Page.navigate", url=f"{BASE}/{path}"); time.sleep(1.5)
                r = cmd("Runtime.evaluate", expression="document.fonts.ready.then(()=>JSON.stringify({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.documentElement.scrollHeight}))", awaitPromise=True, returnByValue=True)
                d = json.loads(r["result"]["value"])
                if d["sw"] > d["cw"]:
                    print(f"OVERFLOW {name} {view} {theme}: {d['sw']} > {d['cw']}")
                cmd("Emulation.setDeviceMetricsOverride", width=w, height=d["h"], deviceScaleFactor=scale, mobile=mobile)
                time.sleep(.3)
                png = cmd("Page.captureScreenshot", format="png", captureBeyondViewport=True)["data"]
                fn = f"{OUT}/{name}-{view}-{theme}.png"
                open(fn, "wb").write(base64.b64decode(png)); print("wrote", fn, d["h"])
finally:
    ws.close(); chrome.terminate()
