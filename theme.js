/* Light/dark toggle. The saved choice is applied in <head> before paint; this wires the button. */
(function () {
  var root = document.documentElement;
  document.querySelectorAll('.theme-toggle').forEach(function (b) {
    function label() { b.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); }
    label();
    b.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
      label();
    });
  });
})();

/* Glass cards: the lit edge follows the pointer; a sheen passes once as each card scrolls into view. */
(function () {
  var sel = '.wk-card,.disc,.pcard,.cs-next a,.sol,.stat,.dp-panel,.cs-section .nots li,.lead,.arc a,.score';
  var cards = document.querySelectorAll(sel);
  if (!cards.length) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  cards.forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    el.addEventListener('pointerleave', function () { el.style.setProperty('--my', '-200px'); });
  });
  if (still || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('glass-in'); io.unobserve(e.target); } });
  }, { threshold: 0.35 });
  cards.forEach(function (el) { io.observe(el); });
})();

/* Scroll dock on long pages: a sections menu to jump around and a back-to-top button whose ring shows progress. */
(function () {
  var main = document.querySelector('main');
  if (!main) return;
  function tall() { return document.documentElement.scrollHeight > innerHeight * 2.5; }
  var heads = [].filter.call(main.querySelectorAll('h2'), function (h) { return !h.closest('a') && h.textContent.trim() && h.offsetParent; });
  var dock = document.createElement('div');
  dock.className = 'sdock';
  var menuHtml = '';
  if (heads.length > 2) {
    heads.forEach(function (h, i) { if (!h.id) h.id = 'sec-' + (i + 1); });
    menuHtml = '<div class="sdock-menu" id="sdock-menu" hidden><p>On this page</p>' + heads.map(function (h) {
      return '<a href="#' + h.id + '">' + h.textContent.trim().replace(/[<>&]/g, '') + '</a>';
    }).join('') + '</div>' +
    '<button class="sdock-b sdock-sec" type="button" aria-label="Sections" aria-expanded="false" aria-controls="sdock-menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg><span>Sections</span></button>';
  }
  dock.innerHTML = menuHtml +
    '<button class="sdock-b sdock-top" type="button" aria-label="Back to top"><svg class="sdock-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20"/><circle class="p" cx="22" cy="22" r="20"/></svg><svg class="sdock-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>';
  document.body.appendChild(dock);
  var ring = dock.querySelector('.p'), C = 2 * Math.PI * 20, menu = dock.querySelector('.sdock-menu'), sec = dock.querySelector('.sdock-sec');
  ring.style.strokeDasharray = C;
  function close() { if (menu) { menu.hidden = true; sec.setAttribute('aria-expanded', 'false'); } }
  function update() {
    var max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    dock.classList.toggle('on', tall() && y > innerHeight * 0.6);
    ring.style.strokeDashoffset = C * (1 - Math.min(1, max > 0 ? y / max : 0));
    if (menu) {
      var cur = null;
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < innerHeight * 0.35) cur = h; });
      [].forEach.call(menu.querySelectorAll('a'), function (a) { a.classList.toggle('cur', cur && a.getAttribute('href') === '#' + cur.id); });
    }
    if (!dock.classList.contains('on')) close();
  }
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
  dock.querySelector('.sdock-top').addEventListener('click', function () { close(); scrollTo({ top: 0, behavior: 'smooth' }); });
  if (sec) {
    sec.addEventListener('click', function (e) { e.stopPropagation(); var o = menu.hidden; menu.hidden = !o; sec.setAttribute('aria-expanded', String(o)); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    document.addEventListener('click', function (e) { if (!dock.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
})();
