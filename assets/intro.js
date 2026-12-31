// XASSEMBLY LABORATORY stands at the top of the page and closes up to XASMLAB.
(() => {
  'use strict';
  const root = document.documentElement;
  const NS = 'http://www.w3.org/2000/svg';
  const both = 'cubic-bezier(.7, 0, .15, 1)';
  // Left edge and width of each letter in the wordmark's own units.
  const boxes = [[0, 94], [101, 102], [211, 82], [310, 106], [440, 71], [519, 102], [637, 82]];

  // Wrap the letters so motion never replaces their own transform attribute.
  function letters(svg) {
    const ready = [...svg.querySelectorAll('g[data-letter]')];
    if (ready.length) return ready;
    return [...svg.querySelectorAll('path')].map(path => {
      const g = document.createElementNS(NS, 'g');
      g.dataset.letter = '';
      path.replaceWith(g); g.append(path);
      return g;
    });
  }

  const make = (name, attributes = {}, ...children) => {
    const node = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attributes)) node.setAttribute(k, v);
    node.append(...children);
    return node;
  };
  // The letters XASMLAB leaves out, drawn to the wordmark's height and weight.
  const spare = {
    S: [82, 'M0 85L11 72C20 80 30 85 43 85C54 85 61 80 61 73C61 65 56 62 38 58C14 53 4 45 4 28C4 11 19 -1.5 40 -1.5C55 -1.5 67 3 77 11L67 25C58 18 49 15 39 15C29 15 23 20 23 27C23 34 28 37 47 42C70 47 80 55 80 72C80 90 65 101.5 42 101.5C26 101.5 11 96 0 85Z'],
    E: [74, 'M0 0H73V17H19V41H66V58H19V83H74V100H0Z'],
    B: [82, 'M0 0H44C65 0 77 10 77 26Q77 41 63 48Q82 54 82 72C82 90 68 100 45 100H0ZM18 16V42H42C53 42 59 37 59 29S53 16 42 16ZM18 57V84H45C57 84 63 79 63 70.5S57 57 45 57Z'],
    L: [71, 'M0 0H19V83H71V100H0Z'],
    Y: [94, 'M0 0H21L47 42L73 0H94L56.5 59V100H37.5V59Z'],
    O: [106, 'M53 -1.5C83 -1.5 106 21 106 50S83 101.5 53 101.5S0 79 0 50S23 -1.5 53 -1.5ZM53 16C33 16 19.5 31 19.5 50S33 84 53 84S86.5 69 86.5 50S73 16 53 16Z'],
    R: [85, 'M0 0H44C68 0 82 12 82 33C82 49 73 60 58 64L85 100H62L38 66H19V100H0ZM19 17V50H43C55 50 62.5 44 62.5 33.5S55 17 43 17Z'],
    A: [102, 'M0 100L42 0H60L102 100H82L72 75H29L19 100ZM35 59H66L50.5 20Z'],
    T: [84, 'M0 0H84V17H51.5V100H32.5V17H0Z']
  };
  const FULL = 'XASSEMBLY LABORATORY';
  // Which of those letters remain in XASMLAB.
  const STAYS = [1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
  const PAIRS = { XA: 7, AS: 8, LY: -8, LA: 8, RA: 6, AT: -6, TO: 6, RY: 0, OR: 15 };
  function gather(svg, go) {
    const all = letters(svg), glyphs = [];
    let x = 0, kept = 0;
    [...FULL].forEach((letter, i, word) => {
      if (letter === ' ') { x += 34; return }
      const width = STAYS[i] ? boxes[kept][1] : spare[letter][0];
      glyphs.push({ letter, x, width, own: STAYS[i] ? kept++ : -1 });
      x += width + (PAIRS[letter + word[i + 1]] ?? 16);
    });
    const end_ = glyphs[glyphs.length - 1], total = end_.x + end_.width, shift = 359.5 - total / 2;

    // Fit the full name to the screen; clear the pills only if it needs their room.
    const box = svg.getBoundingClientRect(), unit = box.width / 719, middle = box.left + box.width / 2;
    const pills = [...document.querySelectorAll('.site-header .pill')];
    let left = 0, right = document.documentElement.clientWidth;
    // The full name shares its line with the pills.
    for (const pill of pills) {
      const b = pill.getBoundingClientRect();
      if (!b.width || b.top > box.bottom) continue;
      if (b.right < middle) left = Math.max(left, b.right); else right = Math.min(right, b.left);
    }
    const room = 2 * Math.min(middle - left, right - middle) - 36;
    const fit = Math.min(1, room / (total * unit));
    const hold = 620, shut = 640;
    svg.style.transformOrigin = '50% 50%';
    if (fit < 1) go(svg, [{ transform: `scale(${fit})` }, { transform: 'none' }], { delay: hold, duration: shut, easing: both });
    let anchor = 0;
    for (const g of glyphs) {
      const from = g.x + shift;
      if (g.own >= 0) {
        anchor = boxes[g.own][0] + boxes[g.own][1];
        go(all[g.own], [{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
        go(all[g.own], [{ transform: `translateX(${from - boxes[g.own][0]}px)` }, { transform: 'none' }], { delay: hold, duration: shut, easing: both });
        continue;
      }
      const node = make('g', { transform: `translate(${from})`, opacity: 0 }, make('path', { d: spare[g.letter][1] }));
      svg.append(node);
      const to = anchor - g.width * .55;
      go(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out', fill: 'none' });
      go(node, [{ opacity: 1 }, { opacity: 1 }], { delay: 180, duration: hold - 180, fill: 'none' });
      go(node, [{ transform: `translate(${from}px, 0)`, opacity: 1 }, { opacity: 0, offset: .5 }, { transform: `translate(${to}px, 0)`, opacity: 0 }],
        { delay: hold, duration: shut, easing: both, fill: 'none' }, () => node.remove());
    }
  }

  const running = new WeakMap();
  function play(svg) {
    running.get(svg)?.();
    const live = [], cleanups = [];
    const go = (node, frames, timing, done) => {
      const animation = node.animate(frames, { fill: 'backwards', ...timing });
      live.push(animation);
      if (done) { cleanups.push(done); animation.finished.then(done, () => {}) }
    };
    svg.style.overflow = 'visible';
    gather(svg, go);
    running.set(svg, () => { live.forEach(a => a.cancel()); cleanups.forEach(f => f()) });
    return live;
  }
  // The full name shows at the very top of the page. Scrolling away closes it
  // to XASMLAB; coming back opens it again. The animations stay paused and one
  // clock moves them, so a change of direction half way is smooth.
  function untilScroll(svg) {
    const REST = 610, END = 1260;
    let live = null, time = 0, target = REST, frame = 0, last = 0;
    const build = at => {
      live = play(svg); time = at;
      for (const animation of live) { animation.pause(); animation.currentTime = at }
    };
    const clear = () => { running.get(svg)?.(); running.delete(svg); live = null };
    const tick = now => {
      frame = 0;
      const passed = last ? Math.min(50, now - last) : 16; last = now;
      time = time < target ? Math.min(target, time + passed) : Math.max(target, time - passed);
      if (time >= END) { clear(); last = 0; return }
      for (const animation of live) animation.currentTime = time;
      if (time !== target) frame = requestAnimationFrame(tick); else last = 0;
    };
    const go = to => {
      target = to;
      if (!live) { if (to === END) return; build(END - 1) }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const follow = () => go(scrollY > 4 ? END : REST);
    if (scrollY <= 4) { build(0); go(REST) }
    addEventListener('scroll', follow, { passive: true });
    addEventListener('resize', () => { if (live && time === REST) build(REST) });
  }

  if (!document.currentScript?.hasAttribute('data-auto')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Hide the word until its first frame, but never for long.
  root.classList.add('opening');
  setTimeout(() => root.classList.remove('opening'), 2500);
  document.addEventListener('DOMContentLoaded', () => {
    untilScroll(document.querySelector('.lab .wordmark'));
    root.classList.remove('opening');
  });
})();
