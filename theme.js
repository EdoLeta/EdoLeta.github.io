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
