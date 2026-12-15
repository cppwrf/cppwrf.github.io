// The page already contains the final binary64 values, including the XOR.
(() => {
  const hero = document.querySelector(".atmosphere");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const phone = matchMedia("(max-width: 43rem)");
  const controls = hero.querySelector(".motion-controls");
  const pause = controls.querySelector(".pause");
  const match = hero.querySelector(".match span");
  const tick = match.querySelector("path");
  const rows = [...hero.querySelectorAll(".bits-row")].map(row => ({
    cells: [...row.querySelectorAll("i")],
    hex: row.querySelector(".hex")
  }));
  const currents = [...hero.querySelectorAll(".drift use")].map((path, i) => ({
    path,
    start: Number(path.getAttribute("stroke-dashoffset")),
    speed: i < 4 ? 44 : 66,
    period: i < 4 ? 546 : 436
  }));

  const clamp = t => Math.max(0, Math.min(1, t));
  const finish = 3100;
  let elapsed = 0;
  let windTime = 0;
  let paused = false;
  let visible = true;
  let frame = 0;
  let last = 0;

  // Each strip grows from short registration marks. Only touch cells under
  // the leading edge, including those it crossed since the previous frame.
  function stream(row, time, previous, step) {
    const rise = 230;
    if (previous > 63 * step + rise) return;
    const first = Math.max(0, Math.ceil((previous - rise) / step));
    const end = previous < 0 && time <= 0 ? 64 : Math.min(64, Math.floor(time / step) + 1);
    for (let i = first; i < end; i++) {
      const style = row.cells[i].style;
      const t = clamp((time - i * step) / rise);
      if (t === 1) {
        style.cssText = "";
      } else {
        const height = .16 + .84 * (1 - (1 - t) ** 3);
        style.transform = "scaleY(" + height + ")";
        style.opacity = .18 + .82 * clamp(t * 4);
        style.setProperty("--flash", Math.sin(Math.PI * t) ** 2 * .84);
      }
    }
    const reveal = clamp(time / (64 * step));
    row.hex.style.clipPath = reveal === 1 ? "" : "inset(0 " + (100 - reveal * 100) + "% 0 0)";
  }

  function compare(time, previous) {
    stream(rows[0], time, previous, 15);
    stream(rows[1], time - 210, previous - 210, 15);
    // Pair the two inputs column by column as each zero appears below.
    const scan = time - 1490;
    stream(rows[2], scan, previous - 1490, 16);
    if (scan >= 0) {
      const first = Math.max(0, Math.ceil((previous - 1490 - 190) / 16));
      for (let i = first; i < 64 && i * 16 <= scan; i++) {
        const t = clamp((scan - i * 16) / 190);
        const flash = t === 1 ? "" : String(.78 * Math.sin(t * Math.PI) ** 2);
        rows[0].cells[i].style.setProperty("--flash", flash);
        rows[1].cells[i].style.setProperty("--flash", flash);
      }
    }
    const t = clamp((time - 2620) / 360);
    match.style.opacity = t;
    match.style.transform = "translateY(" + 6 * (1 - t) ** 3 + "px)";
    tick.style.strokeDashoffset = 1 - clamp((time - 2770) / 330);
    if (time >= finish) {
      match.style.cssText = "";
      tick.style.strokeDashoffset = "";
    }
  }

  function paint(now) {
    frame = requestAnimationFrame(paint);
    const dt = now - last;
    const interval = elapsed < finish ? 33 : phone.matches ? 66 : 49;
    if (dt < interval) return;
    last = now;
    const delta = Math.min(dt, 100);
    if (elapsed < finish) {
      const previous = elapsed;
      elapsed += delta;
      compare(elapsed, previous);
    }
    windTime += delta / 1000;
    const count = phone.matches ? 4 : currents.length;
    for (let i = 0; i < count; i++) {
      const { path, start, speed, period } = currents[i];
      path.style.strokeDashoffset = start - (windTime * speed) % period;
    }
    if (elapsed >= finish) {
      match.style.setProperty("--halo", .105 + .075 * Math.sin(windTime * 1.6));
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (paused || document.hidden || reduced.matches || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(paint);
  }

  function setPaused(value) {
    paused = value;
    pause.classList.toggle("paused", value);
    pause.title = value ? "Resume animation" : "Pause animation";
    pause.setAttribute("aria-label", pause.title);
    sync();
  }

  function reset() {
    controls.hidden = reduced.matches;
    if (reduced.matches) {
      elapsed = finish;
      rows.forEach(row => {
        row.hex.style.clipPath = "";
        row.cells.forEach(cell => { cell.style.cssText = ""; });
      });
      match.style.cssText = "";
      tick.style.strokeDashoffset = "";
      currents.forEach(({ path }) => { path.style.strokeDashoffset = ""; });
    } else {
      elapsed = 0;
      compare(0, -1);
    }
    setPaused(false);
  }

  pause.addEventListener("click", () => setPaused(!paused));
  controls.querySelector(".replay").addEventListener("click", reset);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", reset);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(hero);
  }
  reset();
})();
