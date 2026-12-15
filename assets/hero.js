// The page already contains the final binary64 values, including the XOR.
(() => {
  const hero = document.querySelector(".atmosphere");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const phone = matchMedia("(max-width: 43rem)");
  const [wrf, cpp, xor] = hero.querySelectorAll(".bits-row");
  const inputs = [wrf, cpp].map(row => row.querySelectorAll("i"));
  const zeros = xor.querySelectorAll("i");
  const hex = xor.querySelector(".hex");
  const match = hero.querySelector(".match");
  const currents = [...hero.querySelectorAll(".drift use")].map((path, i) => ({
    path,
    start: Number(path.getAttribute("stroke-dashoffset")),
    speed: i < 4 ? 44 : 66,
    period: i < 4 ? 546 : 436
  }));

  const clamp = t => Math.max(0, Math.min(1, t));
  const finish = 2450;
  let elapsed = 0;
  let windTime = 0;
  let visible = true;
  let frame = 0;
  let last = 0;

  function compare(time) {
    wrf.style.opacity = cpp.style.opacity = clamp(time / 400);
    // Each zero fades in beneath a softly highlighted pair of input bits.
    zeros.forEach((cell, i) => {
      const t = clamp((time - 500 - i * 17) / 130);
      cell.style.opacity = t;
      const highlight = t > 0 && t < 1 ? .16 * Math.sin(Math.PI * t) : "";
      for (const row of inputs) row[i].style.setProperty("--flash", highlight);
    });
    hex.style.opacity = clamp((time - 1700) / 250);
    match.style.opacity = clamp((time - 2000) / 450);
  }

  function paint(now) {
    frame = requestAnimationFrame(paint);
    const dt = now - last;
    const interval = elapsed < finish ? 16 : phone.matches ? 66 : 49;
    if (dt < interval) return;
    last = now;
    const delta = Math.min(dt, 100);
    if (elapsed < finish) {
      elapsed += delta;
      compare(elapsed);
    }
    windTime += delta / 1000;
    const count = phone.matches ? 4 : currents.length;
    for (let i = 0; i < count; i++) {
      const { path, start, speed, period } = currents[i];
      path.style.strokeDashoffset = start - (windTime * speed) % period;
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      elapsed = finish;
      compare(finish);
      return;
    }
    if (document.hidden || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(paint);
  }

  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(hero);
  }
  if (!reduced.matches) compare(0);
  sync();
})();
