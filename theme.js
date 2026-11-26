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

/* Dithered grain background: single pixels scattered on a fixed canvas, dense in the top-left and
   thinning toward the bottom-right, so the page reads like a 1-bit gradient. Static, redrawn on resize and theme change. */
(function () {
  var root = document.documentElement;
  var c = document.createElement('canvas');
  c.className = 'grain-canvas';
  c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  var ctx = c.getContext('2d');
  var seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  function draw() {
    var w = window.innerWidth, h = window.innerHeight;
    c.width = w; c.height = h;
    var dark = root.dataset.theme === 'dark';
    var ink = dark ? [237, 238, 233] : [40, 38, 34];
    var img = ctx.createImageData(w, h), d = img.data;
    var diag = Math.hypot(w, h);
    seed = 7;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var t = Math.hypot(x, y * 1.2) / diag;               // 0 top-left, ~1 bottom-right
        var p = 0.03 + 0.32 * Math.pow(Math.max(0, 1 - t), 2.2); // speck probability
        if (rand() < p) {
          var i = (y * w + x) * 4;
          d[i] = ink[0]; d[i + 1] = ink[1]; d[i + 2] = ink[2];
          d[i + 3] = dark ? 95 : 60;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  var tid;
  window.addEventListener('resize', function () { clearTimeout(tid); tid = setTimeout(draw, 150); });
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  draw();
})();

/* Glass cards: the lit edge follows the pointer; a sheen passes once as each card scrolls into view. */
(function () {
  var sel = '.disc,.pcard,.cs-next a,.sol,.stat,.dp-panel,.cs-section .nots li,.lead,.arc a,.score';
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
