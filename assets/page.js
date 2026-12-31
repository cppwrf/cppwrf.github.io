// The controls stay in place for the whole page. This seats them in the bar,
// hides the bar while reading down, and names the current section on long pages.
(() => {
  'use strict';
  const root = document.documentElement, main = document.querySelector('main');
  const ground = document.querySelector('.ground'), pill = document.querySelector('#theme'), menu = document.querySelector('.menu-btn');
  const cover = document.querySelector('.cover');

  const seat = () => {
    if (!cover) return;
    const height = ground.offsetHeight, offset = Math.max(18, Math.min(36, innerHeight * .029));
    const rest = offset + pill.offsetHeight / 2 - height / 2, top = Math.max(0, cover.getBoundingClientRect().bottom);
    root.style.setProperty('--lift', Math.max(0, Math.min(rest, top)) + 'px');
    root.classList.toggle('landed', top < rest + height / 2);
  };

  // Long pages list their sections at the top; the strip under the bar follows them.
  const entries = [...document.querySelectorAll('.toc a')];
  let strip, name, number, list, button, now = -1;
  if (entries.length > 1) {
    strip = document.createElement('nav');
    strip.className = 'place'; strip.setAttribute('aria-label', 'Current section');
    strip.innerHTML = '<button type="button" aria-expanded="false" aria-controls="place-list"><b></b><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><ul id="place-list" hidden></ul>';
    button = strip.querySelector('button'); number = strip.querySelector('b'); name = strip.querySelector('span'); list = strip.querySelector('ul');
    for (const entry of entries) {
      const item = document.createElement('li'), link = entry.cloneNode(true);
      item.append(link); list.append(item);
    }
    ground.after(strip);
    const open = on => { list.hidden = !on; button.setAttribute('aria-expanded', String(on)) };
    button.addEventListener('click', () => open(list.hidden));
    document.addEventListener('click', e => { if (!button.contains(e.target)) open(false) });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { open(false); button.focus() } });
  }
  const place = () => {
    if (!strip) return;
    const line = 170;
    strip.classList.toggle('on', document.querySelector('.page-head').getBoundingClientRect().bottom < ground.offsetHeight);
    let at = 0;
    entries.forEach((entry, i) => { const part = document.querySelector(entry.hash); if (part && part.getBoundingClientRect().top < line) at = i });
    if (at === now) return;
    now = at; number.textContent = entries[at].dataset.n; name.textContent = entries[at].textContent;
    [...list.querySelectorAll('a')].forEach((a, i) => i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };

  // Down hides the bar, up shows it. It stays until the text is well under way.
  const show = () => root.classList.remove('away');
  let last = scrollY, turn = last, down = false;
  addEventListener('scroll', () => {
    seat(); place();
    const y = Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight));
    if (y === last) return;
    if (y > last !== down) { down = y > last; turn = last }
    last = y;
    if (!down ? turn - y > 3 : main.getBoundingClientRect().top > -60) show();
    else if (down && y - turn > 12 && menu.getAttribute('aria-expanded') !== 'true') root.classList.add('away');
  }, { passive: true });
  addEventListener('resize', () => { seat(); place() });
  document.querySelector('.site-header').addEventListener('focusin', show);
  seat(); place();

  const copy = document.querySelector('.copy');
  copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.parentElement.querySelector('code').textContent); copy.textContent = 'Copied' }
    catch { copy.textContent = 'Select and copy' }
    setTimeout(() => { copy.textContent = 'Copy' }, 1800);
  });
})();
