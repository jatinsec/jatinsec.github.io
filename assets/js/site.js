/**
 * JATINSEC - site effects (progressive enhancement)
 * Cursor glow, background particles, scroll reveals, nav state, portrait tilt.
 * Everything here is cosmetic: the page is fully usable if this file fails.
 * Touch devices and prefers-reduced-motion users get the simplified experience.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var fine = mq('(hover: hover) and (pointer: fine)');
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var raf = window.requestAnimationFrame.bind(window);

  /* ---------- 1. Scroll reveal ---------- */
  var REVEAL = [
    '.hero-main', '.portrait', '.hero-strip',
    '.section-title-row', '.section-intro-text', '.section-subtext',
    '.focus-card', '.research-row', '.platform-bar',
    '.skill-category-row', '.flow-item', '.learning-row', '.education-block',
    '.meta-row', '.prose', '.quote-callout', '.contact-editorial',
    '[data-terminal]', '.term-page-head'
  ].join(',');

  function initReveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var nodes = document.querySelectorAll(REVEAL);
    if (!nodes.length) return;
    root.classList.add('rv');
    var seen = new Map();
    nodes.forEach(function (n) {
      var p = n.parentElement, i = seen.get(p) || 0;
      seen.set(p, i + 1);
      n.classList.add('reveal');
      n.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var n = en.target;
        n.classList.add('in');
        io.unobserve(n);
        if (!n.classList.contains('portrait')) {
          // hand control back to normal hover styles once the entrance has played
          setTimeout(function () { n.classList.remove('reveal', 'in'); n.style.removeProperty('--d'); }, 1100);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------- 2. Scroll progress + nav state ---------- */
  function initNav() {
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; raf(update); } }, { passive: true });
    update();

    var sections = document.querySelectorAll('main > section[id]');
    var links = document.querySelectorAll('.nav-link[href^="#"], .mobile-nav-link[href^="#"]');
    if (!sections.length || !links.length || !('IntersectionObserver' in window)) return;
    var nav = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { nav.observe(s); });
  }

  /* ---------- 3. Cursor glow + card spotlight + portrait tilt (fine pointers only) ---------- */
  var HOVER_SEL = 'a, button, [role="button"], summary, label, select, .focus-card, .research-row, .term-chip';
  var GLOW_SEL = '.focus-card, .platform-bar, .contact-email-box';

  function initPointer() {
    if (reduce || !fine) return;

    var dot = document.createElement('div'); dot.className = 'cursor-dot';
    var ring = document.createElement('div'); ring.className = 'cursor-ring';
    var halo = document.createElement('div'); halo.className = 'cursor-halo';
    [dot, ring, halo].forEach(function (n) { n.setAttribute('aria-hidden', 'true'); document.body.appendChild(n); });

    var tx = 0, ty = 0, rx = 0, ry = 0, hx = 0, hy = 0, running = false, shown = false;

    function place(n, x, y) { n.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)'; }

    function loop() {
      rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2;
      hx += (tx - hx) * 0.08; hy += (ty - hy) * 0.08;
      place(ring, rx, ry); place(halo, hx, hy);
      if (Math.abs(tx - rx) > 0.1 || Math.abs(ty - ry) > 0.1 || Math.abs(tx - hx) > 0.3 || Math.abs(ty - hy) > 0.3) raf(loop);
      else running = false;
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; rx = hx = tx; ry = hy = ty; root.classList.add('cursor-on'); }
      place(dot, tx, ty);
      if (!running) { running = true; raf(loop); }

      var t = e.target instanceof Element ? e.target : null;
      var hot = !!(t && t.closest(HOVER_SEL));
      ring.classList.toggle('is-hover', hot);
      dot.classList.toggle('is-hover', hot);

      var g = t && t.closest(GLOW_SEL);
      if (g) {
        var r = g.getBoundingClientRect();
        g.style.setProperty('--cx', (e.clientX - r.left) + 'px');
        g.style.setProperty('--cy', (e.clientY - r.top) + 'px');
      }

      var p = t && t.closest('.portrait');
      if (p) {
        var f = p.querySelector('.portrait-frame'), b = p.getBoundingClientRect();
        var nx = (e.clientX - b.left) / b.width - 0.5, ny = (e.clientY - b.top) / b.height - 0.5;
        f.style.setProperty('--ry', (nx * 7).toFixed(2) + 'deg');
        f.style.setProperty('--rx', (-ny * 6).toFixed(2) + 'deg');
      }
    }, { passive: true });

    document.querySelectorAll('.portrait').forEach(function (p) {
      p.addEventListener('pointerleave', function () {
        var f = p.querySelector('.portrait-frame');
        f.style.setProperty('--rx', '0deg'); f.style.setProperty('--ry', '0deg');
      });
    });

    document.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') ring.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
    root.addEventListener('mouseleave', function () { root.classList.remove('cursor-on'); shown = false; });
    root.addEventListener('mouseenter', function () { /* re-shown on next pointermove */ });
  }

  /* ---------- 4. Background particles ---------- */
  function initParticles() {
    if (reduce || saveData) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'bg-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var w = 0, h = 0, dpr = 1, parts = [], frame = null, LINK = 120;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(16, Math.min(64, Math.round((w * h) / (fine ? 36000 : 70000))));
      parts = [];
      for (var i = 0; i < n; i++) {
        parts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22, r: 0.7 + Math.random() * 1.1 });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var i, j, p, q, dx, dy, d;
      for (i = 0; i < parts.length; i++) {
        p = parts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
        ctx.fillStyle = 'rgba(0,230,138,0.55)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
        for (j = i + 1; j < parts.length; j++) {
          q = parts[j]; dx = p.x - q.x; dy = p.y - q.y;
          if (dx > LINK || dx < -LINK || dy > LINK || dy < -LINK) continue;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.strokeStyle = 'rgba(34,211,238,' + ((1 - d / LINK) * 0.16).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      frame = raf(draw);
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(size, 200); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (frame) { cancelAnimationFrame(frame); frame = null; } }
      else if (!frame) frame = raf(draw);
    });
    size();
    frame = raf(draw);
  }


  /* ---------- 5. Extra effects ---------- */
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&@/<>';

  // Text "decrypt": letters resolve left to right. Real text is restored at the end;
  // aria-label keeps the heading readable for assistive tech throughout.
  function decrypt(el, delay) {
    var original = el.textContent;
    if (el.__dec || !original.trim()) return;
    el.__dec = true;
    el.setAttribute('aria-label', original.trim());
    var len = original.length, start = null, dur = Math.min(900, 280 + len * 28);
    setTimeout(function () {
      function tick(t) {
        if (start === null) start = t;
        var k = Math.min(1, (t - start) / dur), reveal = Math.floor(k * len), out = '';
        for (var i = 0; i < len; i++) {
          var ch = original.charAt(i);
          out += (i < reveal || !/[A-Za-z0-9]/.test(ch)) ? ch : GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
        }
        el.textContent = out;
        if (k < 1) raf(tick); else el.textContent = original;
      }
      raf(tick);
    }, delay || 0);
  }

  function initDecrypt() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var targets = document.querySelectorAll('.hero-title, .section-heading, .contact-heading, .term-page-head h1');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { io.unobserve(en.target); decrypt(en.target, en.target.classList.contains('hero-title') ? 250 : 120); }
      });
    }, { threshold: 0.6 });
    targets.forEach(function (t) { io.observe(t); });
  }

  // Heading underline sweeps in once the heading is revealed
  function initHeadingLines() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('line-in'); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    document.querySelectorAll('.section-heading').forEach(function (h) { h.classList.add('has-line'); io.observe(h); });
  }

  // Magnetic buttons + click ripple + grid parallax (fine pointers, motion allowed)
  function initInteractive() {
    if (reduce || !fine) return;
    document.querySelectorAll('.btn, .term-open, .nav-terminal').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + 'px');
        b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = document.createElement('span');
      r.className = 'click-ripple'; r.setAttribute('aria-hidden', 'true');
      r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
      document.body.appendChild(r);
      setTimeout(function () { r.remove(); }, 700);
    });
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      raf(function () { root.style.setProperty('--grid-y', (window.scrollY * -0.08).toFixed(1) + 'px'); ticking = false; });
    }, { passive: true });
  }

  /* ---------- boot (each part isolated so one failure cannot break the rest) ---------- */
  [initParticles, initNav, initPointer, initReveal, initDecrypt, initHeadingLines, initInteractive].forEach(function (fn) {
    try { fn(); } catch (err) { if (window.console) console.warn('[jatinsec] ' + fn.name + ' skipped:', err); }
  });
})();
