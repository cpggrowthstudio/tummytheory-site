/* Tummy Theory site motion: reveal on scroll, progress bar, header hide, sticky CTA, count up, speck parallax. */
(function () {
  var reduce = document.documentElement.classList.contains('tt-calm'); // calm version for Reduce Motion visitors
  var doc = document.documentElement;

  // Reveal on scroll
  var sel = '.tt-sec h2, .tt-sec .tt-eyebrow, .tt-sec p, .tt-sec img, .tt-sec details, .tt-sec .tt-sticker, .tt-ben li, #offer .tt-form-wrap, .tt-foot .tt-logo';
  var els = [].slice.call(document.querySelectorAll(sel));
  if (!reduce && 'IntersectionObserver' in window) {
    els.forEach(function (el) {
      el.classList.add('tt-rv');
      var sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--rd', Math.min(sib, 5) * 0.07 + 's');
    });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  // Count up the big numbers on the benefit cards
  function countUp(el) {
    var txt = el.textContent, m = txt.match(/^([\d,]+)(.*)$/);
    if (!m) return;
    var end = parseInt(m[1].replace(/,/g, ''), 10), rest = m[2], t0 = null, dur = 1200;
    function fmt(n) { return n.toLocaleString('en-CA'); }
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(end * e)) + rest;
      if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
    }
    requestAnimationFrame(step);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var seen = new WeakSet();
    var cio = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); countUp(e.target); }
      });
    }, { threshold: 0.6 });
    [].forEach.call(document.querySelectorAll('.tt-ben strong'), function (s) {
      if (s.offsetParent !== null) cio.observe(s);
    });
  }

  // Scroll driven bits
  var bar = document.getElementById('ttProg');
  var hd = document.querySelector('.tt-hd');
  var sticky = document.getElementById('ttSticky');
  var offer = document.getElementById('offer');
  var hero = document.querySelector('.hb');
  var forms = [].slice.call(document.querySelectorAll('.tt-form-wrap, .tt-joined'));
  var specks = [].slice.call(document.querySelectorAll('.tt-specks i'));
  var lastY = window.scrollY, ticking = false;
  function onScroll() {
    var y = window.scrollY, h = doc.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if (hd) {
      if (y > lastY + 4 && y > 160) hd.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 160) hd.classList.remove('is-hidden');
    }
    if (sticky && hero && offer) {
      var heroGone = hero.getBoundingClientRect().bottom < 0;
      var offerIn = forms.some(function (f) { var o = f.getBoundingClientRect(); return o.height > 0 && o.top < window.innerHeight && o.bottom > 0; });
      sticky.classList.toggle('is-on', heroGone && !offerIn);
    }
    if (!reduce && specks.length) {   // read every position first, then write, so the browser lays out once
      var vh = window.innerHeight, vals = specks.map(function (s) {
        var r = s.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return null;
        return ((r.top + r.height / 2 - vh / 2) * (parseFloat(s.style.getPropertyValue('--p')) || -0.1)).toFixed(1);
      });
      specks.forEach(function (s, i) { if (vals[i] !== null) s.style.setProperty('--py', vals[i]); });
    }
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
})();

/* Site wide powder drift: fine specks falling slowly, like dust in space. */
(function () {
  var c = document.getElementById('ttDrift');
  if (!c || document.documentElement.classList.contains('tt-calm')) return;
  var x = c.getContext('2d'), W = 0, H = 0, dpr = 1, P = [], last = 0, run = true;
  var COL = ['250,244,232', '242,232,214', '255,255,255', '236,224,204'];
  function size() {
    dpr = 1; W = innerWidth; H = innerHeight;   // tiny soft specks do not need retina pixels
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    var n = W < 700 ? 42 : 84;
    P = [];
    for (var i = 0; i < n; i++) P.push(mk(Math.random() * H));
  }
  function mk(y) {
    var d = Math.random();                      // depth: 0 far, 1 near
    return { x: Math.random() * W, y: y, d: d, r: 1 + d * 3.4, v: 8 + d * 26, sw: Math.random() * 6.28,
      a: .4 + d * .5, c: COL[(Math.random() * COL.length) | 0], blur: d > .7 };
  }
  var sy = scrollY, dsy = 0;
  addEventListener('scroll', function () { dsy += scrollY - sy; sy = scrollY; }, { passive: true });
  function frame(ts) {
    if (!run) return;
    if (last && ts - last < 30) { requestAnimationFrame(frame); return; }   // 30 fps is plenty for slow drift
    var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      p.y += p.v * dt - dsy * (.08 + p.d * .25);  // drifts down, parallax with scroll
      p.sw += dt * .6;
      var px = p.x + Math.sin(p.sw + p.d * 3) * (6 + p.d * 10);
      if (p.y > H + 10) { P[i] = mk(-10); continue; }
      if (p.y < -10) { p.y = H + 8; }
      x.globalAlpha = p.a * (.7 + .3 * Math.sin(p.sw * 2));
      x.fillStyle = 'rgb(' + p.c + ')';
      
      x.beginPath(); x.arc(px, p.y, p.r, 0, 6.283); x.fill();
    }
    dsy = 0;
    requestAnimationFrame(frame);
  }
  size(); addEventListener('resize', size);
  document.addEventListener('visibilitychange', function () {
    run = !document.hidden; if (run) { last = 0; requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);
})();

/* Hero jar: live cylinder wrap so the label turns smoothly, front only (about 24 degrees each way). */
(function () {
  var box = document.getElementById('ttSpin');
  if (!box || document.documentElement.classList.contains('tt-calm')) return;
  var cv = box.querySelector('canvas'), x = cv.getContext('2d');
  var G = { W: 760, H: 655, cx: 379.39, r: 324.58, y0: 199.74, y1: 587.05, K: 9.74, FW: 1019.71, FWW: 2039 };
  var src = { base: 'jar-base.webp', lab: 'jar-label.webp', mul: 'jar-mul.png', scr: 'jar-scr.png' }, I = {}, left = 4, run = true, t0 = 0;
  Object.keys(src).forEach(function (k) {
    var im = new Image(); im.onload = function () { if (--left === 0) start(); }; im.src = 'img/jar/' + src[k]; I[k] = im;
  });
  var still = box.querySelector('img'), band = document.createElement('canvas'), bx = band.getContext('2d');
  function start() {
    cv.width = G.W; cv.height = G.H; band.width = G.W; band.height = G.H;
    box.classList.add('is-live'); t0 = performance.now() - FADE; kick();
  }
  var vis = true, lastDraw = 0, CYCLE = 48000, FADE = 2200, lastPhi = 99, lastOp = -1;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; kick(); }).observe(box);
  var looping = false;
  function kick() { if (!looping && run && vis && t0) { looping = true; requestAnimationFrame(frame); } }
  function frame(ts) {
    if (!run || !vis) { looping = false; return; }
    if (ts - lastDraw < 50) { requestAnimationFrame(frame); return; }
    lastDraw = ts;
    var k = ((ts - t0) % CYCLE) / CYCLE, e = k * k * (3 - 2 * k) * .25 + k * .75;   // steady, eased at the ends
    var phi = -20 + 40 * e;                                               // one way: left to right, then fades back to the start
    var fadeIn = Math.min(1, (ts - t0) % CYCLE / FADE), fadeOut = Math.min(1, (CYCLE - (ts - t0) % CYCLE) / FADE);
    var op = Math.round(Math.min(fadeIn, fadeOut) * 50) / 50;
    if (op !== lastOp) { cv.style.opacity = op; still.style.opacity = 1 - op; lastOp = op; }
    if (Math.abs(phi - lastPhi) < .12) { requestAnimationFrame(frame); return; }   // only repaint when the label has really moved
    lastPhi = phi;
    var off = (G.FWW - G.FW) / 2 + phi / 180 * G.FW, H = G.y1 - G.y0, lab = I.lab, sx = lab.naturalWidth / G.FWW, sy = lab.naturalHeight / H;
    bx.globalCompositeOperation = 'source-over'; bx.clearRect(0, 0, G.W, G.H);
    var a = Math.ceil(G.cx - G.r * .995), b = Math.floor(G.cx + G.r * .995);
    for (var px = a; px < b; px++) {
      var nx = (px + .5 - G.cx) / G.r, c = Math.sqrt(Math.max(0, 1 - nx * nx));
      var u = off + (Math.asin(nx) / Math.PI + .5) * G.FW, du = G.FW / (Math.PI * G.r * Math.max(c, .05));
      bx.drawImage(lab, u * sx, 0, Math.max(1, du) * sx, lab.naturalHeight, px, G.y0 + G.K * c, 1.02, H);
    }
    bx.globalCompositeOperation = 'multiply'; bx.drawImage(I.mul, 0, 0);
    bx.globalCompositeOperation = 'screen'; bx.drawImage(I.scr, 0, 0);
    bx.globalCompositeOperation = 'destination-in'; bx.drawImage(I.mul, 0, 0);
    x.clearRect(0, 0, G.W, G.H); x.drawImage(I.base, 0, 0); x.drawImage(band, 0, 0);
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () { run = !document.hidden; kick(); });
})();
